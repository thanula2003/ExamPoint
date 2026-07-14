//backend/src/app.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("../routes/authRoutes");
const adminRoutes = require("../routes/adminRoutes");
const teacherRoutes = require("../routes/teacherRoutes");
const studentRoutes = require("../routes/studentRoutes");
const payhereRoutes = require("../routes/payhereRoutes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
// PayHere's notify_url webhook POSTs application/x-www-form-urlencoded, not JSON.
app.use(express.urlencoded({ extended: true }));
app.use("/api/payhere", require("../routes/payhereRoutes"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// POST /api/admin/login, /api/teacher/login, /api/student/login, .../register
app.use("/api", authRoutes);

// GET/PATCH/DELETE /api/admin/teachers, /api/admin/students, ...
app.use("/api/admin", adminRoutes);

// GET/POST /api/teacher/classes, .../exams, .../papers, .../results
app.use("/api/teacher", teacherRoutes);

// GET/POST /api/student/classes, .../my-classes, .../enroll, .../checkout
app.use("/api/student", studentRoutes);

// POST /api/payhere/notify — public webhook, PayHere calls this directly
app.use("/api/payhere", payhereRoutes);

// 404 for anything else under /api
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found." }));

// Centralized error handler (catches anything thrown/passed to next(err))
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

module.exports = app;