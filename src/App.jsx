import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";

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
          <Route path="/register/teacher" element={<ComingSoon label="Teacher Registration" />} />
          <Route path="/register/student" element={<ComingSoon label="Student Registration" />} />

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
            path="/teacher/*"
            element={
              <ProtectedRoute allow={["teacher"]}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />

          {/* Student module */}
          <Route path="/student/*" element={<ComingSoon label="Student Dashboard" />} />

          {/* Fallback */}
          <Route path="*" element={<ComingSoon label="404 — Page not found" />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}