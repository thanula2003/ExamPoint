import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  GraduationCap,
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  LogOut,
  Sun,
  Moon,
  Search,
  LayoutGrid,
  UserCheck,
  RefreshCw,
  Mail,
  Phone,
  Hash,
  ChevronRight,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";
import logoIcon from "../assets/branding/exampoint-logo-icon.png";

/**
 * Admin module — fulfils:
 *  - View pending teachers & students, approve or reject them
 *  - Only approved teachers/students can log in (enforced backend-side)
 *  - View / manage all teachers and students
 *  - Remove any user from the system
 *
 * All data below comes from your real backend — nothing here is mocked:
 *   GET    /api/admin/teachers            -> [{ teacher_id, name, email, phone, status, created_at }]
 *   GET    /api/admin/students            -> [{ student_id, name, email, phone, registration_number, status, created_at }]
 *   PATCH  /api/admin/teachers/:id/status { status: "approved" | "rejected" }
 *   PATCH  /api/admin/students/:id/status { status: "approved" | "rejected" }
 *   DELETE /api/admin/teachers/:id
 *   DELETE /api/admin/students/:id
 */

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "approvals", label: "Pending approvals", icon: Clock },
  { key: "teachers", label: "Teachers", icon: GraduationCap },
  { key: "students", label: "Students", icon: Award },
];

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}

function timeAgo(dateStr) {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [tab, setTab] = useState("overview");
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [banner, setBanner] = useState(null);
  const [search, setSearch] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(null);

  const adminUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("ep_user") || "{}"); } catch { return {}; }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [teachersRes, studentsRes] = await Promise.all([
        api.get("/admin/teachers"),
        api.get("/admin/students"),
      ]);
      setTeachers(teachersRes.data ?? []);
      setStudents(studentsRes.data ?? []);
    } catch (err) {
      setLoadError(err.response?.data?.message || "Couldn't reach the backend. Is the API server running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 3500);
    return () => clearTimeout(t);
  }, [banner]);

  const pendingTeachers = useMemo(() => teachers.filter((t) => t.status === "pending"), [teachers]);
  const pendingStudents = useMemo(() => students.filter((s) => s.status === "pending"), [students]);
  const approvedTeachers = teachers.filter((t) => t.status === "approved").length;
  const approvedStudents = students.filter((s) => s.status === "approved").length;

  const setStatus = async (role, id, status) => {
    setBusyId(id);
    try {
      await api.patch(`/admin/${role}s/${id}/status`, { status });
      const setFn = role === "teacher" ? setTeachers : setStudents;
      setFn((list) => list.map((u) => (u[`${role}_id`] === id ? { ...u, status } : u)));
      setBanner({ type: "success", text: `${role === "teacher" ? "Teacher" : "Student"} ${status}.` });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.message || "Action failed. Try again." });
    } finally {
      setBusyId(null);
    }
  };

  const removeUser = async () => {
    if (!confirmRemove) return;
    const { role, id } = confirmRemove;
    setBusyId(id);
    try {
      await api.delete(`/admin/${role}s/${id}`);
      const setFn = role === "teacher" ? setTeachers : setStudents;
      setFn((list) => list.filter((u) => u[`${role}_id`] !== id));
      setBanner({ type: "success", text: `${confirmRemove.name} was removed.` });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.message || "Couldn't remove this user." });
    } finally {
      setBusyId(null);
      setConfirmRemove(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ep_token");
    localStorage.removeItem("ep_role");
    localStorage.removeItem("ep_user");
    navigate("/login");
  };

  const filteredTeachers = teachers.filter((t) =>
    `${t.name} ${t.email}`.toLowerCase().includes(search.toLowerCase())
  );
  const filteredStudents = students.filter((s) =>
    `${s.name} ${s.email} ${s.registration_number}`.toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = pendingTeachers.length + pendingStudents.length;
  const activeTabMeta = TABS.find((t) => t.key === tab);

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} admin-root`}>
      <style>{`
        /* ---- self-contained design tokens ---- */
        .admin-root {
          --ink: #211B33;
          --ink-soft: #6B6480;
          --ink-faint: #9C96B3;
          --paper: #F1EEF9;
          --surface: #FFFFFF;
          --surface-2: #F6F3FC;
          --border: #E7E1F5;
          --navy: #6C4FE0;
          --navy-2: #5B3FD1;
          --navy-deep: #2E1E82;
          --navy-soft: #F0EBFC;
          --gold: #6C4FE0;
          --green: #2E9B6B;
          --green-soft: #E7F6EE;
          --rose: #C24560;
          --rose-soft: #FBEAEE;
          --amber: #B8860B;
          --amber-soft: #FBF1DC;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;

          --sidebar-bg: linear-gradient(190deg, var(--navy) 0%, var(--navy-deep) 100%);
          --sidebar-text: rgba(255,255,255,0.72);
          --sidebar-text-strong: #ffffff;
          --sidebar-active-bg: rgba(255,255,255,0.14);
          --sidebar-border: rgba(255,255,255,0.14);

          font-family: var(--sans); color: var(--ink); background: var(--paper); min-height: 100vh;
        }
        .admin-root.dark {
          --ink: #EDEAFB;
          --ink-soft: #A79FC4;
          --ink-faint: #726A8E;
          --paper: #100C1B;
          --surface: #1B1630;
          --surface-2: #241D3D;
          --border: #34294F;
          --navy: #9B84F5;
          --navy-2: #B09EF8;
          --navy-soft: #241D3D;
          --gold: #B09EF8;
          --green: #6FD9A6;
          --green-soft: #17301F;
          --rose: #E38AA0;
          --rose-soft: #341A22;
          --amber: #E0B24E;
          --amber-soft: #2E2612;

          --sidebar-bg: linear-gradient(190deg, #1B1630 0%, #0C0916 100%);
          --sidebar-text: var(--ink-soft);
          --sidebar-text-strong: var(--ink);
          --sidebar-active-bg: rgba(155, 132, 245, 0.16);
          --sidebar-border: var(--border);
        }
        .admin-root * { box-sizing: border-box; }
        .admin-root a { color: inherit; text-decoration: none; }
        .admin-root button { font-family: inherit; cursor: pointer; }
        .admin-root :focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
        .admin-root { display: flex; }

        /* ---- sidebar (colored, office-suite style) ---- */
        .admin-sidebar {
          width: 252px; flex-shrink: 0;
          display: flex; flex-direction: column; padding: 18px 14px;
          position: sticky; top: 0; height: 100vh; background: var(--sidebar-bg);
        }
        .admin-brand {
          display: flex; align-items: center; gap: 10px; padding: 8px 8px 20px;
          border-bottom: 1px solid var(--sidebar-border); margin-bottom: 16px;
        }
        .admin-brand-chip {
          background: #fff; border-radius: 8px; padding: 5px 7px; display: flex; align-items: center; box-shadow: 0 4px 10px -4px rgba(0,0,0,0.3);
        }
        .admin-brand-chip img { width: 18px; height: 18px; object-fit: contain; display: block; }
        .admin-brand span { font-family: var(--serif); font-weight: 600; font-size: 16px; color: var(--sidebar-text-strong); }

        .admin-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
        .admin-nav-btn {
          display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 9px;
          border: none; background: none; color: var(--sidebar-text); font-size: 13.6px; font-weight: 500; text-align: left;
          position: relative; transition: background 0.15s ease, color 0.15s ease;
        }
        .admin-nav-btn:hover { background: rgba(255,255,255,0.08); color: var(--sidebar-text-strong); }
        .admin-nav-btn.active { background: var(--sidebar-active-bg); color: var(--sidebar-text-strong); font-weight: 600; }
        .admin-nav-btn.active::before {
          content: ""; position: absolute; left: -14px; top: 8px; bottom: 8px; width: 3px; border-radius: 3px; background: #fff;
        }
        .admin-root.dark .admin-nav-btn.active::before { background: var(--navy); }
        .admin-nav-badge {
          margin-left: auto; background: #fff; color: var(--navy-deep); font-size: 10.5px; font-family: var(--mono); font-weight: 700;
          border-radius: 999px; padding: 1px 7px; min-width: 18px; text-align: center;
        }
        .admin-root.dark .admin-nav-badge { background: var(--rose); color: #fff; }

        .admin-sidebar-foot { border-top: 1px solid var(--sidebar-border); padding-top: 14px; margin-top: 10px; }
        .admin-user-row { display: flex; align-items: center; gap: 10px; padding: 4px 10px 14px; }
        .admin-user-avatar {
          width: 32px; height: 32px; border-radius: 50%; background: #fff; color: var(--navy-deep);
          display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;
        }
        .admin-root.dark .admin-user-avatar { background: var(--navy); color: #fff; }
        .admin-user-row div b { color: var(--sidebar-text-strong); display: block; font-size: 12.8px; font-weight: 600; line-height: 1.3; }
        .admin-user-row div span { color: var(--sidebar-text); font-size: 11px; }
        .admin-logout {
          display: flex; align-items: center; gap: 8px; width: 100%; padding: 9px 12px; border-radius: 9px;
          border: none; background: none; color: rgba(255,255,255,0.65); font-size: 13px; font-weight: 600;
        }
        .admin-root.dark .admin-logout { color: var(--rose); }
        .admin-logout:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .admin-root.dark .admin-logout:hover { background: var(--rose-soft); }

        /* ---- main ---- */
        .admin-main { flex: 1; min-width: 0; }
        .admin-topbar {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 22px 34px 18px;
        }
        .admin-breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink-faint); margin-bottom: 4px; }
        .admin-title { font-family: var(--serif); font-size: 23px; font-weight: 600; }
        .admin-subtitle { font-size: 12.5px; color: var(--ink-soft); margin-top: 3px; }
        .admin-search { position: relative; width: 240px; }
        .admin-search input { padding-left: 34px !important; }
        .admin-search svg { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--ink-faint); }
        .admin-content { padding: 6px 34px 60px; max-width: 1120px; }

        .ep-input {
          background: var(--surface); border: 1px solid var(--border); color: var(--ink);
          padding: 10px 13px; border-radius: 8px; font-size: 13.8px; width: 100%;
        }
        .ep-input:focus { border-color: var(--navy); }
        .ep-theme-btn {
          width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface);
          display: flex; align-items: center; justify-content: center; color: var(--ink-soft); flex-shrink: 0;
        }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }
        .ep-cta {
          background: var(--navy); color: #fff; padding: 9px 16px; border-radius: 8px;
          font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy);
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta.danger { background: var(--rose); border-color: var(--rose); }
        .ep-cta.sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
        .ep-cta:disabled { opacity: 0.55; cursor: not-allowed; }

        .admin-banner {
          position: fixed; top: 20px; right: 24px; z-index: 100; padding: 12px 16px; border-radius: 10px;
          font-size: 13.5px; font-weight: 500; box-shadow: 0 12px 30px -10px rgba(0,0,0,0.3);
          display: flex; align-items: center; gap: 8px;
        }
        .admin-banner.success { background: var(--green-soft); color: var(--green); }
        .admin-banner.error { background: var(--rose-soft); color: var(--rose); }

        .load-error {
          display: flex; align-items: center; gap: 10px; background: var(--rose-soft); color: var(--rose);
          padding: 12px 14px; border-radius: 10px; font-size: 13.5px; margin-bottom: 20px;
        }

        /* ---- overview stat cards ---- */
        .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 26px; }
        .stat-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
          padding: 18px; display: flex; flex-direction: column; gap: 10px; position: relative; overflow: hidden;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -12px rgba(20,10,60,0.10);
        }
        .stat-card::before {
          content: ""; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--tone-color);
        }
        .stat-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: var(--tone-bg); color: var(--tone-color); }
        .stat-num { font-family: var(--mono); font-size: 25px; font-weight: 600; line-height: 1; }
        .stat-label { font-size: 12.5px; color: var(--ink-soft); }

        .section-title { font-size: 14.5px; font-weight: 600; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; color: var(--ink); }
        .section-title .count { color: var(--ink-faint); font-weight: 500; }
        .section-block { margin-bottom: 28px; }

        .ep-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10);
        }
        .empty-state { padding: 40px 20px; text-align: center; color: var(--ink-faint); font-size: 13.5px; }

        .row-list { display: flex; flex-direction: column; }
        .user-row {
          display: flex; align-items: center; gap: 14px; padding: 14px 18px; border-bottom: 1px solid var(--border);
        }
        .row-list .user-row:last-child { border-bottom: none; }
        .user-row:hover { background: var(--surface-2); }
        .user-avatar {
          width: 38px; height: 38px; border-radius: 50%; background: var(--navy-soft); color: var(--navy);
          display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0;
        }
        .user-main { flex: 1; min-width: 0; }
        .user-name { font-size: 14px; font-weight: 600; color: var(--ink); margin-bottom: 2px; }
        .user-meta { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12.3px; color: var(--ink-soft); }
        .user-meta span { display: inline-flex; align-items: center; gap: 4px; }
        .user-meta svg { color: var(--ink-faint); }
        .user-time { font-size: 11.5px; color: var(--ink-faint); white-space: nowrap; }

        .ep-badge {
          font-family: var(--mono); font-size: 10.5px; padding: 3px 9px; border-radius: 999px;
          display: inline-flex; align-items: center; gap: 5px; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap;
        }
        .ep-badge.pending { background: var(--amber-soft); color: var(--amber); }
        .ep-badge.approved { background: var(--green-soft); color: var(--green); }
        .ep-badge.rejected { background: var(--rose-soft); color: var(--rose); }

        .row-actions { display: flex; gap: 6px; flex-shrink: 0; }
        .icon-btn {
          width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface);
          display: inline-flex; align-items: center; justify-content: center; color: var(--ink-soft);
        }
        .icon-btn:hover { border-color: var(--navy); color: var(--navy); }
        .icon-btn.approve:hover { border-color: var(--green); color: var(--green); background: var(--green-soft); }
        .icon-btn.reject:hover, .icon-btn.remove:hover { border-color: var(--rose); color: var(--rose); background: var(--rose-soft); }
        .icon-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .modal-backdrop {
          position: fixed; inset: 0; background: rgba(20, 16, 31, 0.5); display: flex;
          align-items: center; justify-content: center; z-index: 200; padding: 20px;
        }
        .modal-box { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 24px; max-width: 380px; width: 100%; }
        .modal-box h3 { font-family: var(--serif); font-size: 18px; margin-bottom: 8px; color: var(--ink); }
        .modal-box p { font-size: 13.8px; color: var(--ink-soft); margin-bottom: 20px; line-height: 1.5; }
        .modal-actions { display: flex; gap: 10px; justify-content: flex-end; }

        .ep-spinner {
          width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--navy);
          animation: ep-spin 0.7s linear infinite; margin: 0 auto 10px;
        }
        @keyframes ep-spin { to { transform: rotate(360deg); } }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }

        @media (max-width: 900px) {
          .admin-sidebar { display: none; }
          .stat-grid { grid-template-columns: repeat(2, 1fr); }
          .admin-search { display: none; }
          .admin-content { padding: 6px 18px 50px; }
          .admin-topbar { padding: 18px 18px 14px; }
        }
      `}</style>

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-chip">
            <img src={logoIcon} alt="" />
          </div>
          <span>ExamPoint</span>
        </div>
        <nav className="admin-nav">
          {TABS.map(({ key, label, icon: Icon }) => {
            const count = key === "approvals" ? pendingCount : 0;
            return (
              <button
                key={key}
                className={`admin-nav-btn ${tab === key ? "active" : ""}`}
                onClick={() => setTab(key)}
              >
                <Icon size={16} />
                {label}
                {count > 0 && <span className="admin-nav-badge">{count}</span>}
              </button>
            );
          })}
        </nav>
        <div className="admin-sidebar-foot">
          <div className="admin-user-row">
            <div className="admin-user-avatar">{initials(adminUser.email || "Admin")}</div>
            <div>
              <b>{adminUser.email || "Admin"}</b>
              <span>Administrator</span>
            </div>
          </div>
          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <div className="admin-breadcrumb">
              Admin <ChevronRight size={12} /> {activeTabMeta?.label}
            </div>
            <div className="admin-title">{activeTabMeta?.label}</div>
            <div className="admin-subtitle">
              {teachers.length + students.length} total accounts · {pendingCount} awaiting review
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {(tab === "teachers" || tab === "students") && (
              <div className="admin-search">
                <Search size={14} />
                <input
                  className="ep-input"
                  placeholder={`Search ${tab}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
            <button className="ep-cta ghost sm" onClick={loadData} disabled={loading}>
              <RefreshCw size={14} className={loading ? "ep-spin-icon" : ""} /> Refresh
            </button>
            <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        <div className="admin-content">
          {loadError && (
            <div className="load-error">
              <XCircle size={16} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{loadError}</span>
              <button className="ep-cta sm ghost" onClick={loadData}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="empty-state"><div className="ep-spinner" />Loading live data from the server…</div>
          ) : (
            <>
              {tab === "overview" && (
                <Overview
                  pendingTeachers={pendingTeachers.length}
                  pendingStudents={pendingStudents.length}
                  approvedTeachers={approvedTeachers}
                  approvedStudents={approvedStudents}
                />
              )}

              {tab === "approvals" && (
                <>
                  <ApprovalSection
                    title="Pending teachers"
                    rows={pendingTeachers}
                    role="teacher"
                    busyId={busyId}
                    onApprove={(id) => setStatus("teacher", id, "approved")}
                    onReject={(id) => setStatus("teacher", id, "rejected")}
                    metaFields={["email", "phone"]}
                  />
                  <ApprovalSection
                    title="Pending students"
                    rows={pendingStudents}
                    role="student"
                    busyId={busyId}
                    onApprove={(id) => setStatus("student", id, "approved")}
                    onReject={(id) => setStatus("student", id, "rejected")}
                    metaFields={["email", "registration_number"]}
                  />
                </>
              )}

              {tab === "teachers" && (
                <UserList
                  role="teacher"
                  rows={filteredTeachers}
                  busyId={busyId}
                  onRemove={(row) => setConfirmRemove({ role: "teacher", id: row.teacher_id, name: row.name })}
                  metaFields={["email", "phone"]}
                />
              )}

              {tab === "students" && (
                <UserList
                  role="student"
                  rows={filteredStudents}
                  busyId={busyId}
                  onRemove={(row) => setConfirmRemove({ role: "student", id: row.student_id, name: row.name })}
                  metaFields={["email", "registration_number"]}
                />
              )}
            </>
          )}
        </div>
      </main>

      {banner && (
        <div className={`admin-banner ${banner.type}`}>
          {banner.type === "success" ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          {banner.text}
        </div>
      )}

      {confirmRemove && (
        <div className="modal-backdrop" onClick={() => setConfirmRemove(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Remove {confirmRemove.name}?</h3>
            <p>This permanently deletes their account and everything tied to it. This can't be undone.</p>
            <div className="modal-actions">
              <button className="ep-cta ghost sm" onClick={() => setConfirmRemove(null)}>Cancel</button>
              <button className="ep-cta danger sm" onClick={removeUser} disabled={busyId === confirmRemove.id}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Sub-components ---------------- */

const TONE = {
  amber: { bg: "var(--amber-soft)", color: "var(--amber)" },
  green: { bg: "var(--green-soft)", color: "var(--green)" },
};

function Overview({ pendingTeachers, pendingStudents, approvedTeachers, approvedStudents }) {
  const cards = [
    { label: "Pending teachers", value: pendingTeachers, icon: Clock, tone: "amber" },
    { label: "Pending students", value: pendingStudents, icon: Clock, tone: "amber" },
    { label: "Approved teachers", value: approvedTeachers, icon: UserCheck, tone: "green" },
    { label: "Approved students", value: approvedStudents, icon: UserCheck, tone: "green" },
  ];
  return (
    <div className="stat-grid">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <div
          key={label}
          className="stat-card"
          style={{ "--tone-bg": TONE[tone].bg, "--tone-color": TONE[tone].color }}
        >
          <div className="stat-icon"><Icon size={16} /></div>
          <div className="stat-num">{value}</div>
          <div className="stat-label">{label}</div>
        </div>
      ))}
    </div>
  );
}

function MetaField({ field, value }) {
  const icons = { email: Mail, phone: Phone, registration_number: Hash };
  const Icon = icons[field] || Hash;
  if (!value) return null;
  return <span><Icon size={12} /> {value}</span>;
}

function ApprovalSection({ title, rows, role, busyId, onApprove, onReject, metaFields }) {
  return (
    <div className="section-block">
      <div className="section-title">{title} <span className="count">({rows.length})</span></div>
      <div className="ep-card">
        {rows.length === 0 ? (
          <div className="empty-state">No pending {role}s right now.</div>
        ) : (
          <div className="row-list">
            {rows.map((row) => {
              const id = row[`${role}_id`];
              return (
                <div className="user-row" key={id}>
                  <div className="user-avatar">{initials(row.name)}</div>
                  <div className="user-main">
                    <div className="user-name">{row.name}</div>
                    <div className="user-meta">
                      {metaFields.map((f) => <MetaField key={f} field={f} value={row[f]} />)}
                    </div>
                  </div>
                  <div className="user-time">{timeAgo(row.created_at)}</div>
                  <div className="row-actions">
                    <button
                      className="icon-btn approve"
                      disabled={busyId === id}
                      onClick={() => onApprove(id)}
                      title="Approve"
                    >
                      <CheckCircle2 size={15} />
                    </button>
                    <button
                      className="icon-btn reject"
                      disabled={busyId === id}
                      onClick={() => onReject(id)}
                      title="Reject"
                    >
                      <XCircle size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function UserList({ rows, role, busyId, onRemove, metaFields }) {
  return (
    <div className="ep-card">
      {rows.length === 0 ? (
        <div className="empty-state">No {role}s found.</div>
      ) : (
        <div className="row-list">
          {rows.map((row) => {
            const id = row[`${role}_id`];
            return (
              <div className="user-row" key={id}>
                <div className="user-avatar">{initials(row.name)}</div>
                <div className="user-main">
                  <div className="user-name">{row.name}</div>
                  <div className="user-meta">
                    {metaFields.map((f) => <MetaField key={f} field={f} value={row[f]} />)}
                  </div>
                </div>
                <span className={`ep-badge ${row.status}`}>{row.status}</span>
                <div className="row-actions">
                  <button
                    className="icon-btn remove"
                    disabled={busyId === id}
                    onClick={() => onRemove(row)}
                    title="Remove user"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}