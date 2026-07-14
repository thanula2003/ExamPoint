import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import RegisterTeacherPage from "./pages/RegisterTeacherPage";
import RegisterStudentPage from "./pages/RegisterStudentPage";
import ClassPage from "./pages/ClassPage";
import PaperBuilder from "./pages/PaperBuilder";
import ResultsPage from "./pages/ResultsPage";
import StudentDashboard from "./pages/StudentDashboard";
import ExamRoom from "./pages/ExamRoom";

// import PaymentResultPage from "./pages/PaymentResultPage";

// Placeholder pages — we'll build these next, one at a time.
function ComingSoon({ label }) {
  return (
    <div style={{ padding: "80px 24px", textAlign: "center", fontFamily: "sans-serif" }}>
      <h2>{label}</h2>
      <p>This page hasn't been built yet.</p>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/teacher" element={<RegisterTeacherPage />} />
          <Route path="/register/student" element={<RegisterStudentPage />} />

          {/* Admin module */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allow={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Teacher module */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allow={["teacher"]}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/classes/:classId"
            element={
              <ProtectedRoute allow={["teacher"]}>
                <ClassPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/classes/:classId/exams/:examId/paper"
            element={
              <ProtectedRoute allow={["teacher"]}>
                <PaperBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/classes/:classId/exams/:examId/results"
            element={
              <ProtectedRoute allow={["teacher"]}>
                <ResultsPage />
              </ProtectedRoute>
            }
          />

          {/* Student module */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allow={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/exams/:examId"
            element={
              <ProtectedRoute allow={["student"]}>
                <ExamRoom />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<ComingSoon label="404 — Page not found" />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}