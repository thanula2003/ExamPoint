import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  BookOpen,
  LayoutGrid,
  Plus,
  Sun,
  Moon,
  LogOut,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  X,
  Calendar,
  Clock,
  FileEdit,
  Trash2,
  Coins,
  ClipboardList,
  BarChart3,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";
import logoIcon from "../assets/branding/exampoint-logo-icon.png";

/**
 * Class detail page — teacher creates/edits/deletes exams for one class,
 * and jumps into the MCQ paper builder for each exam.
 *
 * Backend endpoints used:
 *   GET    /api/teacher/classes/:classId          -> class row (owner-checked)
 *   GET    /api/teacher/classes/:classId/exams    -> [{ exam_id, title, exam_date, start_time, end_time, status, question_count }]
 *   POST   /api/teacher/classes/:classId/exams    { title, exam_date, start_time, end_time }
 *   DELETE /api/teacher/exams/:examId
 */

function formatLKR(value) {
  const n = Number(value) || 0;
  return n === 0 ? "Free" : `Rs. ${n.toLocaleString("en-LK")}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatTime(t) {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hour = Number(h);
  const period = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${m} ${period}`;
}

export default function ClassPage() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const [cls, setCls] = useState(null);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [banner, setBanner] = useState(location.state?.banner || null);
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const teacherUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("ep_user") || "{}"); } catch { return {}; }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [classRes, examsRes] = await Promise.all([
        api.get(`/teacher/classes/${classId}`),
        api.get(`/teacher/classes/${classId}/exams`),
      ]);
      setCls(classRes.data);
      setExams(examsRes.data ?? []);
    } catch (err) {
      setLoadError(err.response?.data?.message || "Couldn't load this class.");
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Exam status is computed server-side from the current time, so it changes
  // on its own as the clock passes start/end times. Poll periodically so the
  // teacher sees "ongoing"/"completed" appear without needing to refresh.
  useEffect(() => {
    const interval = setInterval(() => { loadAll(); }, 30000);
    return () => clearInterval(interval);
  }, [loadAll]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 3500);
    return () => clearTimeout(t);
  }, [banner]);

  const handleCreated = (exam) => {
    setExams((list) => [exam, ...list]);
    setShowCreate(false);
    setBanner({ type: "success", text: `"${exam.title}" was scheduled.` });
  };

  const goToPaper = (exam) => {
    navigate(`/teacher/classes/${classId}/exams/${exam.exam_id}/paper`, { state: { exam, cls } });
  };

  const goToResults = (exam) => {
    navigate(`/teacher/classes/${classId}/exams/${exam.exam_id}/results`, { state: { exam, cls } });
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.exam_id);
    try {
      await api.delete(`/teacher/exams/${confirmDelete.exam_id}`);
      setExams((list) => list.filter((e) => e.exam_id !== confirmDelete.exam_id));
      setBanner({ type: "success", text: `"${confirmDelete.title}" was deleted.` });
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.message || "Couldn't delete the exam." });
    } finally {
      setBusyId(null);
      setConfirmDelete(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ep_token");
    localStorage.removeItem("ep_role");
    localStorage.removeItem("ep_user");
    navigate("/login");
  };

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} teacher-root`}>
      <style>{`
        .teacher-root {
          --ink: #211B33; --ink-soft: #6B6480; --ink-faint: #9C96B3;
          --paper: #F1EEF9; --surface: #FFFFFF; --surface-2: #F6F3FC; --border: #E7E1F5;
          --navy: #6C4FE0; --navy-2: #5B3FD1; --navy-deep: #2E1E82; --navy-soft: #F0EBFC;
          --gold: #6C4FE0; --green: #2E9B6B; --green-soft: #E7F6EE;
          --rose: #C24560; --rose-soft: #FBEAEE; --amber: #B8860B; --amber-soft: #FBF1DC;
          --blue: #2E6FB8; --blue-soft: #E8F1FB;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
          --sidebar-bg: linear-gradient(190deg, var(--navy) 0%, var(--navy-deep) 100%);
          --sidebar-text: rgba(255,255,255,0.72); --sidebar-text-strong: #ffffff;
          --sidebar-active-bg: rgba(255,255,255,0.14); --sidebar-border: rgba(255,255,255,0.14);
          font-family: var(--sans); color: var(--ink); background: var(--paper); min-height: 100vh;
        }
        .teacher-root.dark {
          --ink: #EDEAFB; --ink-soft: #A79FC4; --ink-faint: #726A8E;
          --paper: #100C1B; --surface: #1B1630; --surface-2: #241D3D; --border: #34294F;
          --navy: #9B84F5; --navy-2: #B09EF8; --navy-soft: #241D3D;
          --gold: #B09EF8; --green: #6FD9A6; --green-soft: #17301F;
          --rose: #E38AA0; --rose-soft: #341A22; --amber: #E0B24E; --amber-soft: #2E2612;
          --blue: #7FB4E8; --blue-soft: #17263A;
          --sidebar-bg: linear-gradient(190deg, #1B1630 0%, #0C0916 100%);
          --sidebar-text: var(--ink-soft); --sidebar-text-strong: var(--ink);
          --sidebar-active-bg: rgba(155, 132, 245, 0.16); --sidebar-border: var(--border);
        }
        .teacher-root * { box-sizing: border-box; }
        .teacher-root a { color: inherit; text-decoration: none; }
        .teacher-root button { font-family: inherit; cursor: pointer; }
        .teacher-root :focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
        .teacher-root { display: flex; }

        .t-sidebar { width: 252px; flex-shrink: 0; display: flex; flex-direction: column; padding: 18px 14px; position: sticky; top: 0; height: 100vh; background: var(--sidebar-bg); }
        .t-brand { display: flex; align-items: center; gap: 10px; padding: 8px 8px 20px; border-bottom: 1px solid var(--sidebar-border); margin-bottom: 16px; }
        .t-brand-chip { background: #fff; border-radius: 8px; padding: 5px 7px; display: flex; align-items: center; box-shadow: 0 4px 10px -4px rgba(0,0,0,0.3); }
        .t-brand-chip img { width: 18px; height: 18px; object-fit: contain; display: block; }
        .t-brand span { font-family: var(--serif); font-weight: 600; font-size: 16px; color: var(--sidebar-text-strong); }
        .t-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
        .t-nav-btn { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 9px; border: none; background: none; color: var(--sidebar-text); font-size: 13.6px; font-weight: 500; text-align: left; position: relative; }
        .t-nav-btn:hover { background: rgba(255,255,255,0.08); color: var(--sidebar-text-strong); }
        .t-nav-btn.active { background: var(--sidebar-active-bg); color: var(--sidebar-text-strong); font-weight: 600; }
        .t-nav-btn.active::before { content: ""; position: absolute; left: -14px; top: 8px; bottom: 8px; width: 3px; border-radius: 3px; background: #fff; }
        .teacher-root.dark .t-nav-btn.active::before { background: var(--navy); }
        .t-sidebar-foot { border-top: 1px solid var(--sidebar-border); padding-top: 14px; margin-top: 10px; }
        .t-user-row { display: flex; align-items: center; gap: 10px; padding: 4px 10px 14px; }
        .t-user-avatar { width: 32px; height: 32px; border-radius: 50%; background: #fff; color: var(--navy-deep); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
        .teacher-root.dark .t-user-avatar { background: var(--navy); color: #fff; }
        .t-user-row div b { color: var(--sidebar-text-strong); display: block; font-size: 12.8px; font-weight: 600; line-height: 1.3; }
        .t-user-row div span { color: var(--sidebar-text); font-size: 11px; }
        .t-logout { display: flex; align-items: center; gap: 8px; width: 100%; padding: 9px 12px; border-radius: 9px; border: none; background: none; color: rgba(255,255,255,0.65); font-size: 13px; font-weight: 600; }
        .teacher-root.dark .t-logout { color: var(--rose); }
        .t-logout:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .teacher-root.dark .t-logout:hover { background: var(--rose-soft); }

        .t-main { flex: 1; min-width: 0; }
        .t-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 22px 34px 18px; flex-wrap: wrap; }
        .t-breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink-faint); margin-bottom: 4px; }
        .t-breadcrumb a:hover { color: var(--navy); }
        .t-title { font-family: var(--serif); font-size: 23px; font-weight: 600; }
        .t-subtitle { font-size: 12.5px; color: var(--ink-soft); margin-top: 3px; }
        .t-content { padding: 6px 34px 60px; max-width: 1120px; }

        .ep-cta { background: var(--navy); color: #fff; padding: 9px 16px; border-radius: 8px; font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy); display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta.danger { background: var(--rose); border-color: var(--rose); }
        .ep-cta.sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
        .ep-cta:disabled { opacity: 0.55; cursor: not-allowed; }
        .ep-theme-btn { width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); display: flex; align-items: center; justify-content: center; color: var(--ink-soft); flex-shrink: 0; }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }

        .t-banner { position: fixed; top: 20px; right: 24px; z-index: 100; padding: 12px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 500; box-shadow: 0 12px 30px -10px rgba(0,0,0,0.3); display: flex; align-items: center; gap: 8px; max-width: 360px; }
        .t-banner.success { background: var(--green-soft); color: var(--green); }
        .t-banner.error { background: var(--rose-soft); color: var(--rose); }
        .t-banner.info { background: var(--blue-soft); color: var(--blue); }
        .load-error { display: flex; align-items: center; gap: 10px; background: var(--rose-soft); color: var(--rose); padding: 12px 14px; border-radius: 10px; font-size: 13.5px; margin-bottom: 20px; }

        .class-header {
          background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 22px 24px;
          margin-bottom: 26px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10);
        }
        .class-header-left { display: flex; align-items: center; gap: 16px; }
        .class-header-icon { width: 48px; height: 48px; border-radius: 12px; background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .class-header-title { font-family: var(--serif); font-size: 19px; font-weight: 600; margin-bottom: 4px; }
        .class-header-meta { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12.8px; color: var(--ink-soft); }
        .class-header-meta span { display: inline-flex; align-items: center; gap: 5px; }
        .class-header-fee { font-family: var(--mono); font-size: 16px; font-weight: 600; color: var(--navy); text-align: right; }
        .class-header-fee-label { font-size: 11.5px; color: var(--ink-faint); text-align: right; }

        .section-title { font-size: 14.5px; font-weight: 600; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; color: var(--ink); }
        .section-title .count { color: var(--ink-faint); font-weight: 500; font-size: 13px; }

        .empty-state { padding: 50px 20px; text-align: center; color: var(--ink-faint); font-size: 13.8px; background: var(--surface); border: 1px dashed var(--border); border-radius: 14px; }
        .empty-state svg { margin-bottom: 10px; color: var(--ink-faint); }

        .exam-list { display: flex; flex-direction: column; gap: 12px; }
        .exam-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px;
          display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10);
        }
        .exam-card-main { flex: 1; min-width: 200px; }
        .exam-title { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 4px; }
        .exam-meta { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12.5px; color: var(--ink-soft); }
        .exam-meta span { display: inline-flex; align-items: center; gap: 5px; }
        .exam-meta svg { color: var(--ink-faint); }
        .ep-badge { font-family: var(--mono); font-size: 10.5px; padding: 3px 9px; border-radius: 999px; display: inline-flex; align-items: center; gap: 5px; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
        .ep-badge.scheduled { background: var(--blue-soft); color: var(--blue); }
        .ep-badge.ongoing { background: var(--amber-soft); color: var(--amber); }
        .ep-badge.completed { background: var(--green-soft); color: var(--green); }
        .exam-actions { display: flex; gap: 8px; flex-shrink: 0; }

        .modal-backdrop { position: fixed; inset: 0; background: rgba(20, 16, 31, 0.5); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; }
        .modal-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; max-width: 440px; width: 100%; }
        .modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
        .modal-head h3 { font-family: var(--serif); font-size: 19px; color: var(--ink); }
        .modal-close { border: none; background: none; color: var(--ink-faint); cursor: pointer; display: flex; }
        .modal-close:hover { color: var(--ink); }
        .modal-box p { font-size: 13.8px; color: var(--ink-soft); margin-bottom: 20px; line-height: 1.5; }
        .modal-actions { display: flex; gap: 10px; justify-content: flex-end; }

        .ep-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .ep-label { font-size: 13px; font-weight: 600; color: var(--ink-soft); }
        .ep-input { background: var(--paper); border: 1px solid var(--border); color: var(--ink); padding: 11px 13px; border-radius: 9px; font-size: 14px; width: 100%; }
        .teacher-root.dark .ep-input { background: var(--surface); }
        .ep-input:focus { border-color: var(--navy); }
        .ep-error-text { font-size: 12.3px; color: var(--rose); margin-top: -2px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .field-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }

        .ep-spinner { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--navy); animation: ep-spin 0.7s linear infinite; margin: 0 auto 10px; }
        @keyframes ep-spin { to { transform: rotate(360deg); } }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }

        @media (max-width: 900px) {
          .t-sidebar { display: none; }
          .t-content { padding: 6px 18px 50px; }
          .t-topbar { padding: 18px 18px 14px; }
          .field-row, .field-row-3 { grid-template-columns: 1fr; }
          .class-header { flex-direction: column; align-items: flex-start; }
          .class-header-fee, .class-header-fee-label { text-align: left; }
        }
      `}</style>

      <aside className="t-sidebar">
        <div className="t-brand">
          <div className="t-brand-chip"><img src={logoIcon} alt="" /></div>
          <span>ExamPoint</span>
        </div>
        <nav className="t-nav">
          <Link to="/teacher" className="t-nav-btn"><LayoutGrid size={16} /> Overview</Link>
          <Link to="/teacher" className="t-nav-btn active"><BookOpen size={16} /> My Classes</Link>
        </nav>
        <div className="t-sidebar-foot">
          <div className="t-user-row">
            <div className="t-user-avatar">{(teacherUser.name || "T")[0]?.toUpperCase()}</div>
            <div>
              <b>{teacherUser.name || teacherUser.email || "Teacher"}</b>
              <span>Teacher</span>
            </div>
          </div>
          <button className="t-logout" onClick={handleLogout}><LogOut size={15} /> Log out</button>
        </div>
      </aside>

      <main className="t-main">
        <div className="t-topbar">
          <div>
            <div className="t-breadcrumb">
              <Link to="/teacher">Teacher</Link> <ChevronRight size={12} />
              <Link to="/teacher">My Classes</Link> <ChevronRight size={12} />
              {cls ? (cls.class_name || cls.subject) : "…"}
            </div>
            <div className="t-title">{cls ? (cls.class_name || cls.subject) : "Class"}</div>
            <div className="t-subtitle">{exams.length} exam{exams.length === 1 ? "" : "s"} scheduled</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="ep-cta ghost sm" onClick={() => navigate("/teacher")}>
              <ChevronLeft size={14} /> Back to classes
            </button>
            <button className="ep-cta ghost sm" onClick={loadAll} disabled={loading}>
              <RefreshCw size={14} className={loading ? "ep-spin-icon" : ""} /> Refresh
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
              <button className="ep-cta sm ghost" onClick={loadAll}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="empty-state"><div className="ep-spinner" />Loading class details…</div>
          ) : cls ? (
            <>
              <div className="class-header">
                <div className="class-header-left">
                  <div className="class-header-icon"><BookOpen size={22} /></div>
                  <div>
                    <div className="class-header-title">{cls.class_name || cls.subject}</div>
                    <div className="class-header-meta">
                      <span>{cls.subject}</span>
                      <span>{cls.grade}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="class-header-fee">
                    <Coins size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
                    {formatLKR(cls.fee)}
                  </div>
                  <div className="class-header-fee-label">enrollment fee</div>
                </div>
              </div>

              <div className="section-title">
                Exams <span className="count">{exams.length}</span>
                <button className="ep-cta sm" onClick={() => setShowCreate(true)}>
                  <Plus size={14} /> Create exam
                </button>
              </div>

              {exams.length === 0 ? (
                <div className="empty-state">
                  <ClipboardList size={26} />
                  <div style={{ marginBottom: 14 }}>No exams scheduled for this class yet.</div>
                  <button className="ep-cta sm" onClick={() => setShowCreate(true)} style={{ margin: "0 auto" }}>
                    <Plus size={14} /> Create your first exam
                  </button>
                </div>
              ) : (
                <div className="exam-list">
                  {exams.map((exam) => (
                    <div className="exam-card" key={exam.exam_id}>
                      <div className="exam-card-main">
                        <div className="exam-title">{exam.title}</div>
                        <div className="exam-meta">
                          <span><Calendar size={13} /> {formatDate(exam.exam_date)}</span>
                          <span><Clock size={13} /> {formatTime(exam.start_time)} – {formatTime(exam.end_time)}</span>
                          <span><ClipboardList size={13} /> {exam.question_count} question{exam.question_count === 1 ? "" : "s"}</span>
                          <span className={`ep-badge ${exam.status}`}>{exam.status}</span>
                        </div>
                      </div>
                      <div className="exam-actions">
                        {exam.status === "completed" && (
                          <button className="ep-cta ghost sm" onClick={() => goToResults(exam)}>
                            <BarChart3 size={13} /> View results
                          </button>
                        )}
                        <button className="ep-cta ghost sm" onClick={() => goToPaper(exam)}>
                          <FileEdit size={13} /> {exam.question_count > 0 ? "Edit paper" : "Add paper"}
                        </button>
                        <button
                          className="ep-cta ghost sm"
                          onClick={() => setConfirmDelete(exam)}
                          disabled={busyId === exam.exam_id}
                          style={{ color: "var(--rose)", borderColor: "var(--rose-soft)" }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      </main>

      {banner && <div className={`t-banner ${banner.type}`}>{banner.text}</div>}

      {showCreate && (
        <CreateExamModal classId={classId} onClose={() => setShowCreate(false)} onCreated={handleCreated} />
      )}

      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head"><h3>Delete "{confirmDelete.title}"?</h3></div>
            <p>This removes the exam and its entire MCQ paper permanently. This can't be undone.</p>
            <div className="modal-actions">
              <button className="ep-cta ghost sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="ep-cta danger sm" onClick={handleDelete} disabled={busyId === confirmDelete.exam_id}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateExamModal({ classId, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [examDate, setExamDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !examDate || !startTime || !endTime) {
      setError("Every field is required.");
      return;
    }
    if (startTime >= endTime) {
      setError("End time must be after start time.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.post(`/teacher/classes/${classId}/exams`, {
        title: title.trim(),
        exam_date: examDate,
        start_time: startTime,
        end_time: endTime,
      });
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't create the exam. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Create an exam</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {error && <div className="ep-error-text" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="ep-field">
            <label className="ep-label" htmlFor="ce-title">Exam title *</label>
            <input
              id="ce-title" className="ep-input" placeholder="e.g. Mid-Term Assessment"
              value={title} onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="ep-field">
            <label className="ep-label" htmlFor="ce-date">Date *</label>
            <input
              id="ce-date" type="date" className="ep-input"
              value={examDate} onChange={(e) => setExamDate(e.target.value)}
            />
          </div>

          <div className="field-row">
            <div className="ep-field">
              <label className="ep-label" htmlFor="ce-start">Start time *</label>
              <input
                id="ce-start" type="time" className="ep-input"
                value={startTime} onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="ep-field">
              <label className="ep-label" htmlFor="ce-end">End time *</label>
              <input
                id="ce-end" type="time" className="ep-input"
                value={endTime} onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="ep-cta" style={{ width: "100%", marginTop: 4 }} disabled={saving}>
            {saving ? "Creating…" : "Create exam"}
          </button>
        </form>
      </div>
    </div>
  );
}