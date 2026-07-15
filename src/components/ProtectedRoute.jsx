
//protectedRoute.jsx
import { Navigate } from "react-router-dom";

/**
 * Wrap any protected page with this and pass the roles allowed to see it.
 * Usage in App.jsx:
 *   <Route path="/admin/*" element={
 *     <ProtectedRoute allow={["admin"]}><AdminDashboard /></ProtectedRoute>
 *   } />
 */
export default function ProtectedRoute({ allow, children }) {
  const token = localStorage.getItem("ep_token");
  const role = localStorage.getItem("ep_role");

  if (!token || !role || !allow.includes(role)) {
    return <Navigate to="/login" replace />;
  }
  return children;
}