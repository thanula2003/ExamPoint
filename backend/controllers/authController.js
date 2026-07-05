const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const sign = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

const pendingOrRejectedMessage = (status) =>
  status === "pending"
    ? "Your account is pending admin approval. You'll be able to log in once it's approved."
    : "Your account was rejected. Please contact the admin.";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.teacherRegister = async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
    return res.status(400).json({ message: "Name, email, phone and password are all required." });
  }
  if (!EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  try {
    const [existing] = await pool.query("SELECT teacher_id FROM teachers WHERE email = ? LIMIT 1", [email.trim()]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO teachers (name, email, phone, password, status) VALUES (?, ?, ?, ?, 'pending')",
      [name.trim(), email.trim(), phone.trim(), hash]
    );

    res.status(201).json({
      message: "Registration submitted. An admin will review your account before you can log in.",
      teacher_id: result.insertId,
    });
  } catch (err) {
    console.error("teacherRegister error:", err);
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

exports.studentRegister = async (req, res) => {
  const { name, email, phone, registration_number, password } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !registration_number?.trim() || !password) {
    return res.status(400).json({ message: "Name, email, phone, registration number and password are all required." });
  }
  if (!EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  try {
    const [existingEmail] = await pool.query("SELECT student_id FROM students WHERE email = ? LIMIT 1", [
      email.trim(),
    ]);
    if (existingEmail.length > 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const [existingReg] = await pool.query(
      "SELECT student_id FROM students WHERE registration_number = ? LIMIT 1",
      [registration_number.trim()]
    );
    if (existingReg.length > 0) {
      return res.status(409).json({ message: "This registration number is already in use." });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO students (name, email, phone, registration_number, password, status) VALUES (?, ?, ?, ?, ?, 'pending')",
      [name.trim(), email.trim(), phone.trim(), registration_number.trim(), hash]
    );

    res.status(201).json({
      message: "Registration submitted. An admin will review your account before you can log in.",
      student_id: result.insertId,
    });
  } catch (err) {
    console.error("studentRegister error:", err);
    res.status(500).json({ message: "Server error. Please try again." });
  }
};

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