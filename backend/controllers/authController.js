const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const sign = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

const pendingOrRejectedMessage = (status) =>
  status === "pending"
    ? "Your account is pending admin approval. You'll be able to log in once it's approved."
    : "Your account was rejected. Please contact the admin.";

exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM admins WHERE email = ? LIMIT 1", [email]);
    const admin = rows[0];
    if (!admin) return res.status(401).json({ message: "Incorrect email or password." });

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(401).json({ message: "Incorrect email or password." });

    const token = sign({ id: admin.admin_id, role: "admin", email: admin.email });
    res.json({ token, admin: { admin_id: admin.admin_id, email: admin.email } });
  } catch (err) {
    console.error("adminLogin error:", err);
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

exports.teacherLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM teachers WHERE email = ? LIMIT 1", [email]);
    const teacher = rows[0];
    if (!teacher) return res.status(401).json({ message: "Incorrect email or password." });

    const match = await bcrypt.compare(password, teacher.password);
    if (!match) return res.status(401).json({ message: "Incorrect email or password." });

    if (teacher.status !== "approved") {
      return res.status(403).json({ message: pendingOrRejectedMessage(teacher.status) });
    }

    const token = sign({ id: teacher.teacher_id, role: "teacher", email: teacher.email });
    res.json({
      token,
      teacher: {
        teacher_id: teacher.teacher_id,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        status: teacher.status,
      },
    });
  } catch (err) {
    console.error("teacherLogin error:", err);
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

exports.studentLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM students WHERE email = ? LIMIT 1", [email]);
    const student = rows[0];
    if (!student) return res.status(401).json({ message: "Incorrect email or password." });

    const match = await bcrypt.compare(password, student.password);
    if (!match) return res.status(401).json({ message: "Incorrect email or password." });

    if (student.status !== "approved") {
      return res.status(403).json({ message: pendingOrRejectedMessage(student.status) });
    }

    const token = sign({ id: student.student_id, role: "student", email: student.email });
    res.json({
      token,
      student: {
        student_id: student.student_id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        registration_number: student.registration_number,
        status: student.status,
      },
    });
  } catch (err) {
    console.error("studentLogin error:", err);
    res.status(500).json({ message: "Server error. Please try again." });
  }
};
