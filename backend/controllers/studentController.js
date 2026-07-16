// studentController.js
const pool = require("../config/db");
const { generateCheckoutHash, formatAmount } = require("../utils/payhere");
const { generateStudentResultPDF } = require("../utils/pdfGenerator");

/**
 * PAYMENT NOTE:
 * Payment is confirmed the moment PayHere's popup reports success
 * (payhere.onCompleted on the frontend), which then calls confirmPayment
 * below directly. This is simple and matches the technique used in the
 * reference project, but it trusts the browser's word that payment
 * succeeded — there's no server-to-server verification. Fine for getting
 * this working now; swap for a notify_url webhook (or PayHere's Payment
 * Retrieval API) before any real money is on the line.
 */

exports.getAllClasses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         c.class_id, c.subject, c.grade, c.class_name, c.fee, c.created_at,
         t.teacher_id, t.name AS teacher_name,
         EXISTS(
           SELECT 1 FROM enrollments e
           WHERE e.class_id = c.class_id AND e.student_id = ? AND e.payment_status = 'paid'
         ) AS is_enrolled
       FROM classes c
       JOIN teachers t ON t.teacher_id = c.teacher_id
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json(rows.map((r) => ({ ...r, is_enrolled: !!r.is_enrolled })));
  } catch (err) {
    console.error("getAllClasses error:", err);
    res.status(500).json({ message: "Couldn't load classes." });
  }
};

exports.getMyClasses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         c.class_id, c.subject, c.grade, c.class_name, c.fee,
         t.name AS teacher_name,
         e.enrollment_id, e.enrolled_at, e.payment_status
       FROM enrollments e
       JOIN classes c ON c.class_id = e.class_id
       JOIN teachers t ON t.teacher_id = c.teacher_id
       WHERE e.student_id = ? AND e.payment_status = 'paid'
       ORDER BY e.enrolled_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error("getMyClasses error:", err);
    res.status(500).json({ message: "Couldn't load your classes." });
  }
};

exports.enroll = async (req, res) => {
  const { class_id } = req.body;
  if (!class_id) return res.status(400).json({ message: "class_id is required." });

  try {
    const [classRows] = await pool.query("SELECT * FROM classes WHERE class_id = ?", [class_id]);
    const cls = classRows[0];
    if (!cls) return res.status(404).json({ message: "Class not found." });

    const [existing] = await pool.query(
      "SELECT * FROM enrollments WHERE student_id = ? AND class_id = ?",
      [req.user.id, class_id]
    );
    if (existing.length > 0) {
      if (existing[0].payment_status === "paid") {
        return res.status(409).json({ message: "You're already enrolled in this class." });
      }
      // A pending/failed enrollment already exists — reuse it instead of duplicating.
      if (Number(cls.fee) === 0) {
        await pool.query("UPDATE enrollments SET payment_status = 'paid' WHERE enrollment_id = ?", [
          existing[0].enrollment_id,
        ]);
        return res.json({ enrolled: true, requiresPayment: false, enrollment_id: existing[0].enrollment_id });
      }
      return res.json({
        enrolled: false,
        requiresPayment: true,
        enrollment_id: existing[0].enrollment_id,
        amount: cls.fee,
      });
    }

    if (Number(cls.fee) === 0) {
      const [result] = await pool.query(
        "INSERT INTO enrollments (student_id, class_id, payment_status) VALUES (?, ?, 'paid')",
        [req.user.id, class_id]
      );
      return res.status(201).json({ enrolled: true, requiresPayment: false, enrollment_id: result.insertId });
    }

    const payhereOrderId = `EP-${Date.now()}-${class_id}`;
    const [result] = await pool.query(
      "INSERT INTO enrollments (student_id, class_id, payment_status, payhere_order_id) VALUES (?, ?, 'pending', ?)",
      [req.user.id, class_id, payhereOrderId]
    );

    res.status(201).json({
      enrolled: false,
      requiresPayment: true,
      enrollment_id: result.insertId,
      amount: cls.fee,
      payhere_order_id: payhereOrderId,
    });
  } catch (err) {
    console.error("enroll error:", err);
    res.status(500).json({ message: "Couldn't process enrollment." });
  }
};

/**
 * Prepares a signed PayHere checkout payload for a pending enrollment.
 * The frontend feeds this straight into payhere.startPayment(...).
 */
exports.createCheckout = async (req, res) => {
  const { enrollmentId } = req.params;

  const { PAYHERE_MERCHANT_ID, PAYHERE_MERCHANT_SECRET, APP_URL, API_URL, PAYHERE_SANDBOX } = process.env;
  if (!PAYHERE_MERCHANT_ID || !PAYHERE_MERCHANT_SECRET) {
    return res.status(500).json({ message: "Payment isn't configured on the server yet." });
  }

  try {
    const [rows] = await pool.query(
      `SELECT e.*, c.subject, c.grade, c.class_name, c.fee, st.name, st.email, st.phone
       FROM enrollments e
       JOIN classes c ON c.class_id = e.class_id
       JOIN students st ON st.student_id = e.student_id
       WHERE e.enrollment_id = ? AND e.student_id = ?`,
      [enrollmentId, req.user.id]
    );
    const enrollment = rows[0];
    if (!enrollment) return res.status(404).json({ message: "Enrollment not found." });
    if (enrollment.payment_status === "paid") {
      return res.status(409).json({ message: "This enrollment is already paid." });
    }

    const currency = "LKR";
    const amount = formatAmount(enrollment.fee);
    const orderId = enrollment.payhere_order_id || `EP-${Date.now()}-${enrollment.class_id}`;

    if (!enrollment.payhere_order_id) {
      await pool.query("UPDATE enrollments SET payhere_order_id = ? WHERE enrollment_id = ?", [
        orderId,
        enrollmentId,
      ]);
    }

    const hash = generateCheckoutHash({
      merchantId: PAYHERE_MERCHANT_ID,
      orderId,
      amount,
      currency,
      merchantSecret: PAYHERE_MERCHANT_SECRET,
    });

    const [firstName, ...rest] = (enrollment.name || "Student").split(" ");

    res.json({
      sandbox: PAYHERE_SANDBOX !== "false",
      merchant_id: PAYHERE_MERCHANT_ID,
      return_url: `${APP_URL}/student/payment/return`,
      cancel_url: `${APP_URL}/student/payment/cancel`,
      notify_url: `${API_URL}/api/payhere/notify`,
      order_id: orderId,
      items: enrollment.class_name || enrollment.subject,
      amount,
      currency,
      first_name: firstName || "Student",
      last_name: rest.join(" ") || "-",
      email: enrollment.email,
      phone: enrollment.phone || "0000000000",
      address: "Not provided",
      city: "Colombo",
      country: "Sri Lanka",
      hash,
    });
  } catch (err) {
    console.error("createCheckout error:", err);
    res.status(500).json({ message: "Couldn't start checkout." });
  }
};

/**
 * Called directly by the frontend from payhere.onCompleted — the instant
 * PayHere's popup reports success, this marks the enrollment paid. Still
 * checks the enrollment belongs to the logged-in student (via JWT), but
 * does not verify anything with PayHere itself.
 */
exports.confirmPayment = async (req, res) => {
  const { enrollmentId } = req.params;
  try {
    const [rows] = await pool.query(
      "SELECT * FROM enrollments WHERE enrollment_id = ? AND student_id = ?",
      [enrollmentId, req.user.id]
    );
    const enrollment = rows[0];
    if (!enrollment) return res.status(404).json({ message: "Enrollment not found." });

    if (enrollment.payment_status !== "paid") {
      await pool.query("UPDATE enrollments SET payment_status = 'paid' WHERE enrollment_id = ?", [enrollmentId]);
    }

    res.json({ message: "Payment confirmed.", enrollment_id: Number(enrollmentId) });
  } catch (err) {
    console.error("confirmPayment error:", err);
    res.status(500).json({ message: "Couldn't confirm payment." });
  }
};

/**
 * Streams a per-question result PDF for the logged-in student's own
 * submission: score, pass/fail, and each question with the student's
 * answer vs. the correct answer highlighted.
 */
exports.downloadMyResultPDF = async (req, res) => {
  const { examId } = req.params;
  try {
    const [submissionRows] = await pool.query(
      `SELECT * FROM submissions WHERE exam_id = ? AND student_id = ?`,
      [examId, req.user.id]
    );

    if (submissionRows.length === 0) {
      return res.status(404).json({ message: "No submission found for this exam." });
    }
    const submission = submissionRows[0];

    if (submission.status === "in_progress") {
      return res.status(400).json({ message: "You have not submitted this exam yet." });
    }

    const [examRows] = await pool.query(
      `SELECT e.exam_id, e.title, e.exam_date, e.start_time, e.end_time,
              c.subject, c.grade, c.class_name
       FROM exams e
       JOIN classes c ON e.class_id = c.class_id
       WHERE e.exam_id = ?`,
      [examId]
    );
    if (examRows.length === 0) {
      return res.status(404).json({ message: "Exam not found." });
    }
    const exam = examRows[0];

    const [studentRows] = await pool.query(
      `SELECT name, email, registration_number FROM students WHERE student_id = ?`,
      [req.user.id]
    );
    const student = studentRows[0];

    const [questions] = await pool.query(
      `SELECT p.question_id, p.question_text, p.option_a, p.option_b, p.option_c, p.option_d,
              p.correct_option, p.question_order,
              sa.selected_option, sa.is_correct
       FROM papers p
       LEFT JOIN submission_answers sa
         ON sa.question_id = p.question_id AND sa.submission_id = ?
       WHERE p.exam_id = ?
       ORDER BY p.question_order ASC, p.question_id ASC`,
      [submission.submission_id, examId]
    );

    generateStudentResultPDF(res, {
      exam,
      subject: exam.subject,
      grade: exam.grade,
      className: exam.class_name,
      student,
      submission,
      questions,
    });
  } catch (err) {
    console.error("Student PDF generation error:", err);
    if (!res.headersSent) {
      res.status(500).json({ message: "Failed to generate your result PDF." });
    }
  }
};