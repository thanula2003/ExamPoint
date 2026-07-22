import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  LayoutGrid,
  BookOpen,
  Plus,
  Sun,
  Moon,
  LogOut,
  RefreshCw,
  ChevronRight,
  X,
  Users,
  Coins,
  ClipboardList,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";
import { useAutoRefresh } from "../hooks/useAutoRefresh";
import logoIcon from "../assets/branding/exampoint-logo-icon.png";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "classes", label: "My Classes", icon: BookOpen },
];

function formatLKR(value) {
  const n = Number(value) || 0;
  return n === 0 ? "Free" : `Rs. ${n.toLocaleString("en-LK")}`;
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [tab, setTab] = useState("overview");
  const [classes, setClasses] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [banner, setBanner] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [deletingClass, setDeletingClass] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const teacherUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("ep_user") || "{}"); } catch { return {}; }
  }, []);

  const loadClasses = async () => {
    setLoadError("");
    try {
      const [classesRes, summaryRes] = await Promise.all([
        api.get("/teacher/classes"),
        api.get("/teacher/students/summary"),
      ]);
      setClasses(classesRes.data ?? []);
      setTotalStudents(summaryRes.data?.total_students ?? 0);
    } catch (err) {
      setLoadError(err.response?.data?.message || "Couldn't reach the backend. Is the API server running?");
    }
  };

  const { refresh, refreshing } = useAutoRefresh(loadClasses, 20000);

  React.useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 3500);
    return () => clearTimeout(t);
  }, [banner]);

  const handleCreated = (newClass) => {
    setClasses((list) => [{ ...newClass, enrolled_count: 0 }, ...list]);
    setShowCreate(false);
    setBanner({ type: "success", text: `"${newClass.class_name || newClass.subject}" was created.` });
  };

  const handleUpdated = (updated) => {
    setClasses((list) => list.map((c) => (c.class_id === updated.class_id ? { ...c, ...updated } : c)));
    setEditingClass(null);
    setBanner({ type: "success", text: `"${updated.class_name || updated.subject}" was updated.` });
  };

  const handleDelete = async () => {
    if (!deletingClass) return;
    setDeleting(true);
    try {
      await api.delete(`/teacher/classes/${deletingClass.class_id}`);
      setClasses((list) => list.filter((c) => c.class_id !== deletingClass.class_id));
      setBanner({ type: "success", text: `"${deletingClass.class_name || deletingClass.subject}" was deleted.` });
      setDeletingClass(null);
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.message || "Couldn't delete the class." });
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ep_token");
    localStorage.removeItem("ep_role");
    localStorage.removeItem("ep_user");
    navigate("/login");
  };

  const openClass = (row) => {
    navigate(`/teacher/classes/${row.class_id}`);
  };

  const activeTabMeta = TABS.find((t) => t.key === tab);

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} teacher-root`}>
      <style>{`
        .teacher-root {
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
          --blue: #2E6FB8;
          --blue-soft: #E8F1FB;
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
        .teacher-root.dark {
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
          --blue: #7FB4E8;
          --blue-soft: #17263A;

          --sidebar-bg: linear-gradient(190deg, #1B1630 0%, #0C0916 100%);
          --sidebar-text: var(--ink-soft);
          --sidebar-text-strong: var(--ink);
          --sidebar-active-bg: rgba(155, 132, 245, 0.16);
          --sidebar-border: var(--border);
        }
        .teacher-root * { box-sizing: border-box; }
        .teacher-root a { color: inherit; text-decoration: none; }
        .teacher-root button { font-family: inherit; cursor: pointer; }
        .teacher-root :focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
        .teacher-root { display: flex; }

        .t-sidebar {
          width: 252px; flex-shrink: 0;
          display: flex; flex-direction: column; padding: 18px 14px;
          position: sticky; top: 0; height: 100vh; background: var(--sidebar-bg);
        }
        .t-brand {
          display: flex; align-items: center; gap: 10px; padding: 8px 8px 20px;
          border-bottom: 1px solid var(--sidebar-border); margin-bottom: 16px;
        }
        .t-brand-chip { background: #fff; border-radius: 8px; padding: 5px 7px; display: flex; align-items: center; box-shadow: 0 4px 10px -4px rgba(0,0,0,0.3); }
        .t-brand-chip img { width: 18px; height: 18px; object-fit: contain; display: block; }
        .t-brand span { font-family: var(--serif); font-weight: 600; font-size: 16px; color: var(--sidebar-text-strong); }

        .t-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
        .t-nav-btn {
          display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 9px;
          border: none; background: none; color: var(--sidebar-text); font-size: 13.6px; font-weight: 500; text-align: left;
          position: relative;
        }
        .t-nav-btn:hover { background: rgba(255,255,255,0.08); color: var(--sidebar-text-strong); }
        .t-nav-btn.active { background: var(--sidebar-active-bg); color: var(--sidebar-text-strong); font-weight: 600; }
        .t-nav-btn.active::before {
          content: ""; position: absolute; left: -14px; top: 8px; bottom: 8px; width: 3px; border-radius: 3px; background: #fff;
        }
        .teacher-root.dark .t-nav-btn.active::before { background: var(--navy); }

        .t-sidebar-foot { border-top: 1px solid var(--sidebar-border); padding-top: 14px; margin-top: 10px; }
        .t-user-row { display: flex; align-items: center; gap: 10px; padding: 4px 10px 14px; }
        .t-user-avatar {
          width: 32px; height: 32px; border-radius: 50%; background: #fff; color: var(--navy-deep);
          display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;
        }
        .teacher-root.dark .t-user-avatar { background: var(--navy); color: #fff; }
        .t-user-row div b { color: var(--sidebar-text-strong); display: block; font-size: 12.8px; font-weight: 600; line-height: 1.3; }
        .t-user-row div span { color: var(--sidebar-text); font-size: 11px; }
        .t-logout {
          display: flex; align-items: center; gap: 8px; width: 100%; padding: 9px 12px; border-radius: 9px;
          border: none; background: none; color: rgba(255,255,255,0.65); font-size: 13px; font-weight: 600;
        }
        .teacher-root.dark .t-logout { color: var(--rose); }
        .t-logout:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .teacher-root.dark .t-logout:hover { background: var(--rose-soft); }

        .t-main { flex: 1; min-width: 0; }
        .t-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 22px 34px 18px; }
        .t-breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink-faint); margin-bottom: 4px; }
        .t-title { font-family: var(--serif); font-size: 23px; font-weight: 600; }
        .t-subtitle { font-size: 12.5px; color: var(--ink-soft); margin-top: 3px; }
        .t-content { padding: 6px 34px 60px; max-width: 1120px; }

        .ep-cta {
          background: var(--navy); color: #fff; padding: 9px 16px; border-radius: 8px;
          font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy);
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta.sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
        .ep-cta:disabled { opacity: 0.55; cursor: not-allowed; }
        .ep-theme-btn {
          width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface);
          display: flex; align-items: center; justify-content: center; color: var(--ink-soft); flex-shrink: 0;
        }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }

        .t-banner {
          position: fixed; top: 20px; right: 24px; z-index: 100; padding: 12px 16px; border-radius: 10px;
          font-size: 13.5px; font-weight: 500; box-shadow: 0 12px 30px -10px rgba(0,0,0,0.3);
          display: flex; align-items: center; gap: 8px; max-width: 360px;
        }
        .t-banner.success { background: var(--green-soft); color: var(--green); }
        .t-banner.error { background: var(--rose-soft); color: var(--rose); }
        .t-banner.info { background: var(--blue-soft); color: var(--blue); }

        .load-error {
          display: flex; align-items: center; gap: 10px; background: var(--rose-soft); color: var(--rose);
          padding: 12px 14px; border-radius: 10px; font-size: 13.5px; margin-bottom: 20px;
        }

        .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 26px; }
        .stat-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
          padding: 18px; display: flex; flex-direction: column; gap: 10px; position: relative; overflow: hidden;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -12px rgba(20,10,60,0.10);
        }
        .stat-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--tone-color); }
        .stat-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: var(--tone-bg); color: var(--tone-color); }
        .stat-num { font-family: var(--mono); font-size: 25px; font-weight: 600; line-height: 1; }
        .stat-label { font-size: 12.5px; color: var(--ink-soft); }

        .section-title { font-size: 14.5px; font-weight: 600; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; color: var(--ink); }
        .section-title .count { color: var(--ink-faint); font-weight: 500; font-size: 13px; }

        .empty-state {
          padding: 50px 20px; text-align: center; color: var(--ink-faint); font-size: 13.8px;
          background: var(--surface); border: 1px dashed var(--border); border-radius: 14px;
        }
        .empty-state svg { margin-bottom: 10px; color: var(--ink-faint); }

        .class-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; }
        .class-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px;
          display: flex; flex-direction: column; gap: 12px; text-align: left; width: 100%;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10);
          transition: border-color 0.15s ease, transform 0.15s ease;
          position: relative;
        }
        .class-card:hover { border-color: var(--navy); transform: translateY(-2px); }
        .class-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
        .class-subject-chip {
          width: 36px; height: 36px; border-radius: 9px; background: var(--navy-soft); color: var(--navy);
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .class-name { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 2px; }
        .class-grade { font-size: 12.3px; color: var(--ink-soft); }
        .class-footer { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 10px; border-top: 1px solid var(--border); }
        .class-fee { font-family: var(--mono); font-size: 13px; font-weight: 600; color: var(--ink); display: flex; align-items: center; }
        .class-arrow { color: var(--ink-faint); }
        .class-card:hover .class-arrow { color: var(--navy); }

        .class-card-actions {
          position: absolute; top: 14px; right: 14px; display: flex; gap: 4px;
          opacity: 0; transition: opacity 0.12s ease; z-index: 2;
        }
        .class-card:hover .class-card-actions { opacity: 1; }
        .class-icon-btn {
          width: 26px; height: 26px; border-radius: 7px; border: 1px solid var(--border);
          background: var(--surface); color: var(--ink-soft); display: flex; align-items: center;
          justify-content: center; flex-shrink: 0;
        }
        .class-icon-btn:hover { color: var(--navy); border-color: var(--navy); }
        .class-icon-btn.danger:hover { color: var(--rose); border-color: var(--rose); background: var(--rose-soft); }

        .confirm-box { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 6px 0 4px; }
        .confirm-icon { width: 46px; height: 46px; border-radius: 50%; background: var(--rose-soft); color: var(--rose); display: flex; align-items: center; justify-content: center; }
        .confirm-text { font-size: 13.8px; color: var(--ink-soft); line-height: 1.5; }
        .confirm-actions { display: flex; gap: 10px; width: 100%; margin-top: 8px; }
        .confirm-actions .ep-cta { flex: 1; }

        .modal-backdrop {
          position: fixed; inset: 0; background: rgba(20, 16, 31, 0.5); display: flex;
          align-items: center; justify-content: center; z-index: 200; padding: 20px;
        }
        .modal-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; max-width: 420px; width: 100%; }
        .modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
        .modal-head h3 { font-family: var(--serif); font-size: 19px; color: var(--ink); }
        .modal-close { border: none; background: none; color: var(--ink-faint); cursor: pointer; display: flex; }
        .modal-close:hover { color: var(--ink); }

        .ep-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .ep-label { font-size: 13px; font-weight: 600; color: var(--ink-soft); }
        .ep-input {
          background: var(--paper); border: 1px solid var(--border); color: var(--ink);
          padding: 11px 13px; border-radius: 9px; font-size: 14px; width: 100%;
        }
        .teacher-root.dark .ep-input { background: var(--surface); }
        .ep-input:focus { border-color: var(--navy); }
        .ep-error-text { font-size: 12.3px; color: var(--rose); margin-top: -2px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

        .ep-spinner {
          width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--navy);
          animation: ep-spin 0.7s linear infinite; margin: 0 auto 10px;
        }
        @keyframes ep-spin { to { transform: rotate(360deg); } }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }

        @media (max-width: 900px) {
          .t-sidebar { display: none; }
          .stat-grid { grid-template-columns: repeat(2, 1fr); }
          .t-content { padding: 6px 18px 50px; }
          .t-topbar { padding: 18px 18px 14px; flex-wrap: wrap; }
          .field-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <aside className="t-sidebar">
        <div className="t-brand">
          <div className="t-brand-chip"><img src={logoIcon} alt="" /></div>
          <span>ExamPoint</span>
        </div>
        <nav className="t-nav">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              className={`t-nav-btn ${tab === key ? "active" : ""}`}
              onClick={() => setTab(key)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
        <div className="t-sidebar-foot">
          <div className="t-user-row">
            <div className="t-user-avatar">{initials(teacherUser.name || teacherUser.email || "Teacher")}</div>
            <div>
              <b>{teacherUser.name || teacherUser.email || "Teacher"}</b>
              <span>Teacher</span>
            </div>
          </div>
          <button className="t-logout" onClick={handleLogout}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </aside>

      <main className="t-main">
        <div className="t-topbar">
          <div>
            <div className="t-breadcrumb">Teacher <ChevronRight size={12} /> {activeTabMeta?.label}</div>
            <div className="t-title">{activeTabMeta?.label}</div>
            <div className="t-subtitle">{classes.length} class{classes.length === 1 ? "" : "es"} created</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="ep-cta sm" onClick={() => setShowCreate(true)}>
              <Plus size={14} /> Create class
            </button>
            <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        <div className="t-content">
          {loadError && (
            <div className="load-error">
              <span style={{ flex: 1 }}>{loadError}</span>
              <button className="ep-cta sm ghost" onClick={refresh}>Retry</button>
            </div>
          )}

          {refreshing && classes.length === 0 ? (
            <div className="empty-state"><div className="ep-spinner" />Loading your classes…</div>
          ) : tab === "overview" ? (
            <Overview
              classCount={classes.length}
              totalStudents={totalStudents}
              classes={classes}
              onCreate={() => setShowCreate(true)}
            />
          ) : (
            <ClassesGrid
              classes={classes}
              onOpen={openClass}
              onCreate={() => setShowCreate(true)}
              onEdit={setEditingClass}
              onDelete={setDeletingClass}
            />
          )}
        </div>
      </main>

      {banner && (
        <div className={`t-banner ${banner.type}`}>{banner.text}</div>
      )}

      {showCreate && (
        <CreateClassModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}

      {editingClass && (
        <EditClassModal
          cls={editingClass}
          onClose={() => setEditingClass(null)}
          onUpdated={handleUpdated}
        />
      )}

      {deletingClass && (
        <DeleteClassModal
          cls={deletingClass}
          deleting={deleting}
          onClose={() => setDeletingClass(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function Overview({ classCount, totalStudents, classes, onCreate }) {
  return (
    <>
      <div className="stat-grid">
        <div className="stat-card" style={{ "--tone-bg": "var(--navy-soft)", "--tone-color": "var(--navy)" }}>
          <div className="stat-icon"><BookOpen size={16} /></div>
          <div className="stat-num">{classCount}</div>
          <div className="stat-label">Classes created</div>
        </div>
        <div className="stat-card" style={{ "--tone-bg": "var(--amber-soft)", "--tone-color": "var(--amber)" }}>
          <div className="stat-icon"><ClipboardList size={16} /></div>
          <div className="stat-num">0</div>
          <div className="stat-label">Exams scheduled</div>
        </div>
        <div className="stat-card" style={{ "--tone-bg": "var(--green-soft)", "--tone-color": "var(--green)" }}>
          <div className="stat-icon"><Users size={16} /></div>
          <div className="stat-num">{totalStudents}</div>
          <div className="stat-label">Students enrolled</div>
        </div>
      </div>

      {classes.length > 0 && (
        <div style={{ marginBottom: 26 }}>
          <div className="section-title">
            Enrollment by class
          </div>
          <div className="class-grid">
            {classes.map((c) => (
              <div className="class-card" key={c.class_id} style={{ cursor: "default" }}>
                <div className="class-card-top">
                  <div className="class-subject-chip"><BookOpen size={16} /></div>
                </div>
                <div>
                  <div className="class-name">{c.class_name || c.subject}</div>
                  <div className="class-grade">{c.subject} · {c.grade}</div>
                </div>
                <div className="class-footer">
                  <span className="class-fee">
                    <Coins size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                    {formatLKR(c.fee)}
                  </span>
                  <span className="class-fee" style={{ color: "var(--green)" }}>
                    <Users size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                    {c.enrolled_count ?? 0} enrolled
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {classes.length === 0 && (
        <div className="empty-state">
          <GraduationCap size={26} />
          <div style={{ marginBottom: 14 }}>
            Create your first class to get started — exam scheduling and grading come once you have one.
          </div>
          <button className="ep-cta sm" onClick={onCreate} style={{ margin: "0 auto" }}>
            <Plus size={14} /> Create class
          </button>
        </div>
      )}
    </>
  );
}

function ClassesGrid({ classes, onOpen, onCreate, onEdit, onDelete }) {
  return (
    <div>
      <div className="section-title">
        My classes <span className="count">{classes.length}</span>
      </div>

      {classes.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={26} />
          <div style={{ marginBottom: 14 }}>You haven't created any classes yet.</div>
          <button className="ep-cta sm" onClick={onCreate} style={{ margin: "0 auto" }}>
            <Plus size={14} /> Create your first class
          </button>
        </div>
      ) : (
        <div className="class-grid">
          {classes.map((c) => (
            <div className="class-card" key={c.class_id}>
              <div className="class-card-actions">
                <button
                  className="class-icon-btn"
                  onClick={(e) => { e.stopPropagation(); onEdit(c); }}
                  aria-label="Edit class"
                >
                  <Pencil size={13} />
                </button>
                <button
                  className="class-icon-btn danger"
                  onClick={(e) => { e.stopPropagation(); onDelete(c); }}
                  aria-label="Delete class"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <button
                onClick={() => onOpen(c)}
                style={{
                  display: "flex", flexDirection: "column", gap: 12,
                  background: "none", border: "none", padding: 0, textAlign: "left", width: "100%",
                }}
              >
                <div className="class-card-top">
                  <div className="class-subject-chip"><BookOpen size={16} /></div>
                  <ChevronRight size={16} className="class-arrow" style={{ marginRight: 26 }} />
                </div>
                <div>
                  <div className="class-name">{c.class_name || c.subject}</div>
                  <div className="class-grade">{c.subject} · {c.grade}</div>
                </div>
                <div className="class-footer">
                  <span className="class-fee">
                    <Coins size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                    {formatLKR(c.fee)}
                  </span>
                  <span className="class-fee" style={{ color: "var(--green)" }}>
                    <Users size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                    {c.enrolled_count ?? 0}
                  </span>
                </div>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateClassModal({ onClose, onCreated }) {
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [className, setClassName] = useState("");
  const [fee, setFee] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!subject.trim() || !grade.trim()) {
      setError("Subject and grade are required.");
      return;
    }
    if (fee && (Number.isNaN(Number(fee)) || Number(fee) < 0)) {
      setError("Fee must be a valid, non-negative number.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.post("/teacher/classes", {
        subject: subject.trim(),
        grade: grade.trim(),
        class_name: className.trim() || undefined,
        fee: fee ? Number(fee) : 0,
      });
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't create the class. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Create a class</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {error && <div className="ep-error-text" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="ep-field">
              <label className="ep-label" htmlFor="cc-subject">Subject *</label>
              <input
                id="cc-subject"
                className="ep-input"
                placeholder="e.g. Physics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="ep-field">
              <label className="ep-label" htmlFor="cc-grade">Grade *</label>
              <input
                id="cc-grade"
                className="ep-input"
                placeholder="e.g. Grade 12"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              />
            </div>
          </div>

          <div className="ep-field">
            <label className="ep-label" htmlFor="cc-name">Class name (optional)</label>
            <input
              id="cc-name"
              className="ep-input"
              placeholder="e.g. Physics Mid-Term Batch"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
          </div>

          <div className="ep-field">
            <label className="ep-label" htmlFor="cc-fee">Fee in LKR (optional, leave blank for free)</label>
            <input
              id="cc-fee"
              className="ep-input"
              type="number"
              min="0"
              placeholder="0"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
          </div>

          <button type="submit" className="ep-cta" style={{ width: "100%", marginTop: 4 }} disabled={saving}>
            {saving ? "Creating…" : "Create class"}
          </button>
        </form>
      </div>
    </div>
  );
}

function EditClassModal({ cls, onClose, onUpdated }) {
  const [subject, setSubject] = useState(cls.subject || "");
  const [grade, setGrade] = useState(cls.grade || "");
  const [className, setClassName] = useState(cls.class_name || "");
  const [fee, setFee] = useState(cls.fee ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!subject.trim() || !grade.trim()) {
      setError("Subject and grade are required.");
      return;
    }
    if (fee !== "" && (Number.isNaN(Number(fee)) || Number(fee) < 0)) {
      setError("Fee must be a valid, non-negative number.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.patch(`/teacher/classes/${cls.class_id}`, {
        subject: subject.trim(),
        grade: grade.trim(),
        class_name: className.trim() || undefined,
        fee: fee === "" ? 0 : Number(fee),
      });
      onUpdated(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't update the class. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Edit class</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {error && <div className="ep-error-text" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="ep-field">
              <label className="ep-label" htmlFor="ec-subject">Subject *</label>
              <input
                id="ec-subject"
                className="ep-input"
                placeholder="e.g. Physics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="ep-field">
              <label className="ep-label" htmlFor="ec-grade">Grade *</label>
              <input
                id="ec-grade"
                className="ep-input"
                placeholder="e.g. Grade 12"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              />
            </div>
          </div>

          <div className="ep-field">
            <label className="ep-label" htmlFor="ec-name">Class name (optional)</label>
            <input
              id="ec-name"
              className="ep-input"
              placeholder="e.g. Physics Mid-Term Batch"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
          </div>

          <div className="ep-field">
            <label className="ep-label" htmlFor="ec-fee">Fee in LKR (optional, leave blank for free)</label>
            <input
              id="ec-fee"
              className="ep-input"
              type="number"
              min="0"
              placeholder="0"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
          </div>

          <button type="submit" className="ep-cta" style={{ width: "100%", marginTop: 4 }} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

function DeleteClassModal({ cls, deleting, onClose, onConfirm }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 360 }}>
        <div className="modal-head">
          <h3>Delete class</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="confirm-box">
          <div className="confirm-icon"><AlertTriangle size={20} /></div>
          <div className="confirm-text">
            Delete <b>{cls.class_name || cls.subject}</b>? This permanently removes the class, its exams,
            question papers, and student enrollments. This cannot be undone.
          </div>
          <div className="confirm-actions">
            <button className="ep-cta ghost" onClick={onClose} disabled={deleting}>Cancel</button>
            <button
              className="ep-cta"
              style={{ background: "var(--rose)", borderColor: "var(--rose)" }}
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}