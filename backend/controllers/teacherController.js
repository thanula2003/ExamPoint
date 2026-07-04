const pool = require("../config/db");

exports.getMyClasses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT class_id, teacher_id, subject, grade, class_name, fee, created_at FROM classes WHERE teacher_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error("getMyClasses error:", err);
    res.status(500).json({ message: "Couldn't load your classes." });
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