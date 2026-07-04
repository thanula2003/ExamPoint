const pool = require("../config/db");

const ALLOWED_STATUS = ["pending", "approved", "rejected"];

exports.getTeachers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT teacher_id, name, email, phone, status, created_at FROM teachers ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("getTeachers error:", err);
    res.status(500).json({ message: "Couldn't load teachers." });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT student_id, name, email, phone, registration_number, status, created_at FROM students ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("getStudents error:", err);
    res.status(500).json({ message: "Couldn't load students." });
  }
};

exports.updateTeacherStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!ALLOWED_STATUS.includes(status)) {
    return res.status(400).json({ message: "Invalid status value." });
  }
  try {
    const [result] = await pool.query("UPDATE teachers SET status = ? WHERE teacher_id = ?", [status, id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Teacher not found." });
    res.json({ message: `Teacher ${status}.` });
  } catch (err) {
    console.error("updateTeacherStatus error:", err);
    res.status(500).json({ message: "Couldn't update this teacher." });
  }
};

exports.updateStudentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!ALLOWED_STATUS.includes(status)) {
    return res.status(400).json({ message: "Invalid status value." });
  }
  try {
    const [result] = await pool.query("UPDATE students SET status = ? WHERE student_id = ?", [status, id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Student not found." });
    res.json({ message: `Student ${status}.` });
  } catch (err) {
    console.error("updateStudentStatus error:", err);
    res.status(500).json({ message: "Couldn't update this student." });
  }
};

exports.deleteTeacher = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM teachers WHERE teacher_id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Teacher not found." });
    res.json({ message: "Teacher removed." });
  } catch (err) {
    console.error("deleteTeacher error:", err);
    res.status(500).json({ message: "Couldn't remove this teacher." });
  }
};

exports.deleteStudent = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM students WHERE student_id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Student not found." });
    res.json({ message: "Student removed." });
  } catch (err) {
    console.error("deleteStudent error:", err);
    res.status(500).json({ message: "Couldn't remove this student." });
  }
};
