//studentExamController.js
const pool = require("../config/db");
const { withComputedStatus, computeExamStatus } = require("../utils/examStatus");

/**
 * SECURITY NOTE: the rule "questions aren't visible until the exam starts"
 * is enforced here, server-side, in getExamQuestions — not just hidden by
 * the frontend UI. Even a student calling the API directly with devtools
 * before start_time gets a 403, not the question list.
 */

/** Confirms the student has a PAID enrollment in the class that owns this exam. */
async function findAccessibleExam(examId, studentId) {
  const [rows] = await pool.query(
    `SELECT e.*, c.class_id, c.subject, c.grade, c.class_name, c.teacher_id
     FROM exams e
     JOIN classes c ON c.class_id = e.class_id
     JOIN enrollments en ON en.class_id = c.class_id
     WHERE e.exam_id = ? AND en.student_id = ? AND en.payment_status = 'paid'`,
    [examId, studentId]
  );
  return rows[0] || null;
}

/** Every exam across every class this student is paid-enrolled in. */
exports.getMyExams = async (req, res) => {
  try {
    const [exams] = await pool.query(
      `SELECT
         e.*, c.subject, c.grade, c.class_name,
         sub.submission_id, sub.score, sub.total_questions, sub.status AS submission_status
       FROM exams e
       JOIN classes c ON c.class_id = e.class_id
       JOIN enrollments en ON en.class_id = c.class_id
       LEFT JOIN submissions sub ON sub.exam_id = e.exam_id AND sub.student_id = ?
       WHERE en.student_id = ? AND en.payment_status = 'paid'
       ORDER BY e.exam_date DESC, e.start_time DESC`,
      [req.user.id, req.user.id]
    );
    res.json(exams.map(withComputedStatus));
  } catch (err) {
    console.error("getMyExams error:", err);
    res.status(500).json({ message: "Couldn't load your exams." });
  }
};

/** Exam metadata for the exam room (title, timing, own submission) — no questions here. */
exports.getExamForRoom = async (req, res) => {
  try {
    const exam = await findAccessibleExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    const [subRows] = await pool.query(
      "SELECT submission_id, score, total_questions, status, submitted_at FROM submissions WHERE exam_id = ? AND student_id = ?",
      [req.params.examId, req.user.id]
    );

    res.json({ ...withComputedStatus(exam), submission: subRows[0] || null });
  } catch (err) {
    console.error("getExamForRoom error:", err);
    res.status(500).json({ message: "Couldn't load this exam." });
  }
};

/**
 * Returns questions WITHOUT correct_option — and only once the exam has
 * actually started. This is the enforcement point for "no early peeking".
 */
exports.getExamQuestions = async (req, res) => {
  try {
    const exam = await findAccessibleExam(req.params.examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    const status = computeExamStatus(exam.exam_date, exam.start_time, exam.end_time);
    if (status === "scheduled") {
      return res.status(403).json({ message: "This exam hasn't started yet.", status });
    }
    if (status === "completed") {
      return res.status(403).json({ message: "This exam has already ended.", status });
    }

    const [existingSub] = await pool.query(
      "SELECT submission_id FROM submissions WHERE exam_id = ? AND student_id = ?",
      [req.params.examId, req.user.id]
    );
    if (existingSub.length > 0) {
      return res.status(403).json({ message: "You've already submitted this exam." });
    }

    const [questions] = await pool.query(
      "SELECT question_id, question_text, option_a, option_b, option_c, option_d, question_order FROM papers WHERE exam_id = ? ORDER BY question_order ASC, question_id ASC",
      [req.params.examId]
    );
    res.json({ exam: withComputedStatus(exam), questions });
  } catch (err) {
    console.error("getExamQuestions error:", err);
    res.status(500).json({ message: "Couldn't load exam questions." });
  }
};

/**
 * Body: { answers: [{ question_id, selected_option }], auto: boolean }
 * Score is computed here, server-side, against the real correct_option —
 * never trust a score the client claims to have calculated.
 */
exports.submitExam = async (req, res) => {
  const { answers, auto } = req.body;
  const examId = req.params.examId;

  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: "answers must be an array." });
  }

  let connection;
  try {
    const exam = await findAccessibleExam(examId, req.user.id);
    if (!exam) return res.status(404).json({ message: "Exam not found." });

    const status = computeExamStatus(exam.exam_date, exam.start_time, exam.end_time);
    // Small grace window past end_time to absorb normal network latency on
    // an auto-submit that fires right at the deadline.
    const now = new Date();
    const end = new Date(`${exam.exam_date}T${exam.end_time}`);
    const graceMs = 15000;
    if (status === "scheduled") {
      return res.status(403).json({ message: "This exam hasn't started yet." });
    }
    if (status === "completed" && now.getTime() - end.getTime() > graceMs) {
      return res.status(403).json({ message: "This exam has already closed." });
    }

    const [existingSub] = await pool.query(
      "SELECT submission_id FROM submissions WHERE exam_id = ? AND student_id = ?",
      [examId, req.user.id]
    );
    if (existingSub.length > 0) {
      return res.status(409).json({ message: "You've already submitted this exam." });
    }

    const [papers] = await pool.query(
      "SELECT question_id, correct_option FROM papers WHERE exam_id = ?",
      [examId]
    );
    const correctByQuestion = new Map(papers.map((p) => [p.question_id, p.correct_option]));
    const totalQuestions = papers.length;

    let score = 0;
    const gradedAnswers = answers
      .filter((a) => correctByQuestion.has(a.question_id))
      .map((a) => {
        const isCorrect = correctByQuestion.get(a.question_id) === a.selected_option;
        if (isCorrect) score += 1;
        return { question_id: a.question_id, selected_option: a.selected_option || null, is_correct: isCorrect };
      });

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [result] = await connection.query(
      `INSERT INTO submissions (exam_id, student_id, submitted_at, score, total_questions, status)
       VALUES (?, ?, NOW(), ?, ?, ?)`,
      [examId, req.user.id, score, totalQuestions, auto ? "auto_submitted" : "submitted"]
    );
    const submissionId = result.insertId;

    for (const a of gradedAnswers) {
      await connection.query(
        "INSERT INTO submission_answers (submission_id, question_id, selected_option, is_correct) VALUES (?, ?, ?, ?)",
        [submissionId, a.question_id, a.selected_option, a.is_correct]
      );
    }

    await connection.commit();
    res.status(201).json({ submission_id: submissionId, score, total_questions: totalQuestions });
  } catch (err) {
    if (connection) await connection.rollback();
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "You've already submitted this exam." });
    }
    console.error("submitExam error:", err);
    res.status(500).json({ message: "Couldn't submit the exam." });
  } finally {
    if (connection) connection.release();
  }
};
