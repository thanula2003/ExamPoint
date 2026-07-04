require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("../routes/authRoutes");
const adminRoutes = require("../routes/adminRoutes");
const teacherRoutes = require("../routes/teacherRoutes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// POST /api/admin/login, /api/teacher/login, /api/student/login
app.use("/api", authRoutes);

// GET/PATCH/DELETE /api/admin/teachers, /api/admin/students, ...
app.use("/api/admin", adminRoutes);

// GET/POST /api/teacher/classes
app.use("/api/teacher", teacherRoutes);

// 404 for anything else under /api
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found." }));

// Centralized error handler (catches anything thrown/passed to next(err))
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

module.exports = app;