//teacherController.js
const pool = require("../config/db");
const { computeExamStatus, withComputedStatus } = require("../utils/examStatus");
const { generateResultsPDF } = require('../utils/pdfGenerator');

const VALID_OPTIONS = ["A", "B", "C", "D"];

/** Confirms this class belongs to the logged-in teacher. Returns the class row or null. */
async function findOwnedClass(classId, teacherId) {
  const [rows] = await pool.query("SELECT * FROM classes WHERE class_id = ? AND teacher_id = ?", [
    classId,
    teacherId,
  ]);
  return rows[0] || null;
}

/** Confirms this exam belongs (via its class) to the logged-in teacher. Returns the exam row or null. */
async function findOwnedExam(examId, teacherId) {
  const [rows] = await pool.query(
    `SELECT e.* FROM exams e
     JOIN classes c ON c.class_id = e.class_id
     WHERE e.exam_id = ? AND c.teacher_id = ?`,
    [examId, teacherId]
  );
  return rows[0] || null;
}

exports.getMyClasses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         c.class_id, c.teacher_id, c.subject, c.grade, c.class_name, c.fee, c.created_at,
         COUNT(CASE WHEN en.payment_status = 'paid' THEN 1 END) AS enrolled_count
       FROM classes c
       LEFT JOIN enrollments en ON en.class_id = c.class_id
       WHERE c.teacher_id = ?
       GROUP BY c.class_id
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error("getMyClasses error:", err);
    res.status(500).json({ message: "Couldn't load your classes." });
  }
};

exports.getEnrollmentSummary = async (req, res) => {
  try {
    const [[{ total_students }]] = await pool.query(
      `SELECT COUNT(DISTINCT en.student_id) AS total_students
       FROM enrollments en
       JOIN classes c ON c.class_id = en.class_id
       WHERE c.teacher_id = ? AND en.payment_status = 'paid'`,
      [req.user.id]
    );
    res.json({ total_students });
  } catch (err) {
    console.error("getEnrollmentSummary error:", err);
    res.status(500).json({ message: "Couldn't load enrollment summary." });
  }
};

exports.createClass = async (req, res) => {
  const { subject, grade, class_name, fee } = req.body;

  if (!subject?.trim() || !grade?.trim()) {
    return res.status(400).json({ message: "Subject and grade are required." });
  }

  const feeValue = fee === undefined || fee === null || fee === "" ? 0 : Number(fee);
  if (Number.isNaN(feeValue) || feeValue < 0) {
    return res.status(400).json({ message: "Fee must be a valid, non-negative number." });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO classes (teacher_id, subject, grade, class_name, fee) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, subject.trim(), grade.trim(), class_name?.trim() || null, feeValue]
    );

    const [rows] = await pool.query("SELECT * FROM classes WHERE class_id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("createClass error:", err);
    res.status(500).json({ message: "Couldn't create the class." });
  }
};

exports.getClassById = async (req, res) => {
  try {
    const cls = await findOwnedClass(req.params.classId, req.user.id);
    if (!cls) return res.status(404).json({ message: "Class not found." });
    res.json(cls);
  } catch (err) {
    console.error("getClassById error:", err);
    res.status(500).json({ message: "Couldn't load this class." });
  }
};

exports.updateClass = async (req, res) => {
  const { subject, grade, class_name, fee } = req.body;

  if (!subject?.trim() || !grade?.trim()) {
    return res.status(400).json({ message: "Subject and grade are required." });
  }

  const feeValue = fee === undefined || fee === null || fee === "" ? 0 : Number(fee);
  if (Number.isNaN(feeValue) || feeValue < 0) {
    return res.status(400).json({ message: "Fee must be a valid, non-negative number." });
  }

  try {
    const cls = await findOwnedClass(req.params.classId, req.user.id);
    if (!cls) return res.status(404).json({ message: "Class not found." });

    await pool.query(
      "UPDATE classes SET subject = ?, grade = ?, class_name = ?, fee = ? WHERE class_id = ?",
      [subject.trim(), grade.trim(), class_name?.trim() || null, feeValue, req.params.classId]
    );

    const [rows] = await pool.query("SELECT * FROM classes WHERE class_id = ?", [req.params.classId]);
    res.json(rows[0]);
  } catch (err) {
    console.error("updateClass error:", err);
    res.status(500).json({ message: "Couldn't update the class." });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    const cls = await findOwnedClass(req.params.classId, req.user.id);
    if (!cls) return res.status(404).json({ message: "Class not found." });

    await pool.query("DELETE FROM classes WHERE class_id = ?", [req.params.classId]);
    res.json({ message: "Class deleted." });
  } catch (err) {
    console.error("deleteClass error:", err);
    res.status(500).json({ message: "Couldn't delete the class." });
  }
};

/* ---------------------------- Exams ---------------------------- */

exports.getExamsForClass = async (req, res) => {
  try {
    const cls = await findOwnedClass(req.params.classId, req.user.id);
    if (!cls) return res.status(404).json({ message: "Class not found." });

    const [exams] = await pool.query(
      `SELECT e.*, (SELECT COUNT(*) FROM papers p WHERE p.exam_id = e.exam_id) AS question_count
       FROM exams e WHERE e.class_id = ? ORDER BY e.exam_date DESC, e.start_time DESC`,
      [req.params.classId]
    );
    res.json(exams.map(withComputedStatus));
  } catch (err) {
    console.error("getExamsForClass error:", err);
    res.status(500).json({ message: "Couldn't load exams for this class." });
  }
};

exports.createExam = async (req, res) => {
  const { title, exam_date, start_time, end_time } = req.body;

  if (!title?.trim() || !exam_date || !start_time || !end_time) {
    return res.status(400).json({ message: "Title, date, start time and end time are all required." });
  }
  if (start_time >= end_time) {
    return res.status(400).json({ message: "End time must be after start time." });
  }

  try {
    const cls = await findOwnedClass(req.params.classId, req.user.id);
    if (!cls) return res.status(404).json({ message: "Class not found." });

    const [result] = await pool.query(
      "INSERT INTO exams (class_id, title, exam_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)",
      [req.params.classId, title.trim(), exam_date, start_time, end_time]
    );

    const [rows] = await pool.query("SELECT *, 0 AS question_count FROM exams WHERE exam_id = ?", [
      result.insertId,
    ]);
    res.status(201).json(withComputedStatus(rows[0]));
  } catch (err) {
    console.error("createExam error:", err);
    res.status(500).json({ message: "Couldn't create the exam." });
  }
};

exports.updateExam = async (req, res) => {
  const { title, exam_date, start_time, end_time } = req.body;

  if (!title?.trim() || !exam_date || !start_time || !end_time) {
    return res.status(400).json({ message: "Title, date, start time and end time are all required." });
  }
  if (start_time >= end_time) {
    return res.status(400).json({ message: "End time must be after start time." });
  }

  try {
    const exam = await findOwnedExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    await pool.query(
      "UPDATE exams SET title = ?, exam_date = ?, start_time = ?, end_time = ? WHERE exam_id = ?",
      [title.trim(), exam_date, start_time, end_time, req.params.examId]
    );

    const [rows] = await pool.query(
      "SELECT *, (SELECT COUNT(*) FROM papers p WHERE p.exam_id = e.exam_id) AS question_count FROM exams e WHERE exam_id = ?",
      [req.params.examId]
    );
    res.json(withComputedStatus(rows[0]));
  } catch (err) {
    console.error("updateExam error:", err);
    res.status(500).json({ message: "Couldn't update the exam." });
  }
};

exports.deleteExam = async (req, res) => {
  try {
    const exam = await findOwnedExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    await pool.query("DELETE FROM exams WHERE exam_id = ?", [req.params.examId]);
    res.json({ message: "Exam deleted." });
  } catch (err) {
    console.error("deleteExam error:", err);
    res.status(500).json({ message: "Couldn't delete the exam." });
  }
};

exports.getExamResults = async (req, res) => {
  try {
    const exam = await findOwnedExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    const [rows] = await pool.query(
      `SELECT
         s.submission_id, s.score, s.total_questions, s.status AS submission_status, s.submitted_at,
         st.student_id, st.name, st.email, st.registration_number
       FROM submissions s
       JOIN students st ON st.student_id = s.student_id
       WHERE s.exam_id = ?
       ORDER BY s.score DESC, st.name ASC`,
      [req.params.examId]
    );

    res.json({ exam: withComputedStatus(exam), results: rows });
  } catch (err) {
    console.error("getExamResults error:", err);
    res.status(500).json({ message: "Couldn't load results for this exam." });
  }
};

/* ---------------------------- Papers (MCQs) ---------------------------- */

exports.getPapers = async (req, res) => {
  try {
    const exam = await findOwnedExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    const [rows] = await pool.query(
      "SELECT * FROM papers WHERE exam_id = ? ORDER BY question_order ASC, question_id ASC",
      [req.params.examId]
    );
    res.json(rows);
  } catch (err) {
    console.error("getPapers error:", err);
    res.status(500).json({ message: "Couldn't load the paper." });
  }
};

exports.savePapers = async (req, res) => {
  const { questions } = req.body;

  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ message: "Add at least one question." });
  }

  for (const [i, q] of questions.entries()) {
    const n = i + 1;
    if (!q.question_text?.trim()) return res.status(400).json({ message: `Question ${n} needs text.` });
    if (!q.option_a?.trim() || !q.option_b?.trim() || !q.option_c?.trim() || !q.option_d?.trim()) {
      return res.status(400).json({ message: `Question ${n} needs all four options filled in.` });
    }
    if (!VALID_OPTIONS.includes(q.correct_option)) {
      return res.status(400).json({ message: `Question ${n} needs a correct option selected.` });
    }
  }

  let connection;
  try {
    const exam = await findOwnedExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    connection = await pool.getConnection();
    await connection.beginTransaction();

    await connection.query("DELETE FROM papers WHERE exam_id = ?", [req.params.examId]);

    for (const [i, q] of questions.entries()) {
      await connection.query(
        `INSERT INTO papers
          (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option, question_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.params.examId,
          q.question_text.trim(),
          q.option_a.trim(),
          q.option_b.trim(),
          q.option_c.trim(),
          q.option_d.trim(),
          q.correct_option,
          i,
        ]
      );
    }

    await connection.commit();
    res.json({ message: "Paper saved.", count: questions.length });
  } catch (err) {
    if (connection) await connection.rollback();
    console.error("savePapers error:", err);
    res.status(500).json({ message: "Couldn't save the paper." });
  } finally {
    if (connection) connection.release();
  }
};

exports.downloadExamResultsPDF = async (req, res) => {
  const { examId } = req.params;
  try {
    const [examRows] = await pool.query(
      `SELECT e.exam_id, e.title, e.exam_date, e.start_time, e.end_time,
              c.class_id, c.subject, c.grade, c.class_name, c.teacher_id
       FROM exams e
       JOIN classes c ON e.class_id = c.class_id
       WHERE e.exam_id = ?`,
      [examId]
    );

    if (examRows.length === 0) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    const exam = examRows[0];

    // Ownership check — only the owning teacher can download
    if (req.user?.id && exam.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized for this exam' });
    }

    const [results] = await pool.query(
      `SELECT s.submission_id, s.score, s.total_questions,
              st.name, st.email, st.registration_number
       FROM submissions s
       JOIN students st ON s.student_id = st.student_id
       WHERE s.exam_id = ? AND s.status IN ('submitted', 'auto_submitted')
       ORDER BY s.score DESC`,
      [examId]
    );

    generateResultsPDF(res, {
      exam,
      subject: exam.subject,
      grade: exam.grade,
      className: exam.class_name,
      results,
    });
  } catch (err) {
    console.error('PDF generation error:', err);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Failed to generate results PDF' });
    }
  }
};