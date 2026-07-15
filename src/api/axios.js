// src/api/axios.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ep_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // Token invalid/expired — this really does mean "log in again".
      localStorage.removeItem("ep_token");
      localStorage.removeItem("ep_role");
      localStorage.removeItem("ep_user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    // 403 and everything else: just reject and let the calling component
    // decide what to show. Never auto-logout on 403 — a background poll
    // hitting a stale/wrong-role token shouldn't kick the user out.
    return Promise.reject(err);
  }
);

export default api;