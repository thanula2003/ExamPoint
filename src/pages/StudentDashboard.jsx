import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Compass,
  BookOpen,
  Sun,
  Moon,
  LogOut,
  RefreshCw,
  ChevronRight,
  Coins,
  CheckCircle2,
  X,
  AlertTriangle,
  Loader2,
  ClipboardList,
  Timer,
  PlayCircle,
  Download,
} from "lucide-react";
import api from "../api/axios";
import { loadPayHereScript } from "../utils/payhere";
import { useTheme } from "../context/ThemeContext";
import { useAutoRefresh } from "../hooks/useAutoRefresh";
import logoIcon from "../assets/branding/exampoint-logo-icon.png";

const TABS = [
  { key: "browse", label: "Browse Classes", icon: Compass },
  { key: "mine", label: "My Classes", icon: BookOpen },
  { key: "exams", label: "Exams", icon: ClipboardList },
];

function formatLKR(value) {
  const n = Number(value) || 0;
  return n === 0 ? "Free" : `Rs. ${n.toLocaleString("en-LK")}`;
}

/**
 * axios with responseType: "blob" means an error response (e.g. 404 JSON
 * { message: "..." }) arrives as a Blob, not a parsed object. This reads
 * that blob back out as text and tries to parse it as JSON so we can show
 * the real backend message instead of a generic failure.
 */
async function extractBlobErrorMessage(err, fallback) {
  const blob = err?.response?.data;
  if (blob instanceof Blob) {
    try {
      const text = await blob.text();
      const parsed = JSON.parse(text);
      if (parsed?.message) return parsed.message;
    } catch {
      // not JSON, fall through
    }
  }
  return err?.response?.data?.message || fallback;
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [tab, setTab] = useState("browse");
  const [allClasses, setAllClasses] = useState([]);
  const [myClasses, setMyClasses] = useState([]);
  const [exams, setExams] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [banner, setBanner] = useState(null);
  const [enrollingId, setEnrollingId] = useState(null);
  const [paymentModal, setPaymentModal] = useState(null); // { class, enrollment_id, amount }
  const [downloadingExamId, setDownloadingExamId] = useState(null);

  const studentUser = (() => {
    try { return JSON.parse(localStorage.getItem("ep_user") || "{}"); } catch { return {}; }
  })();

  const loadAll = async () => {
    setLoadError("");
    try {
      const [allRes, mineRes, examsRes] = await Promise.all([
        api.get("/student/classes"),
        api.get("/student/my-classes"),
        api.get("/student/exams"),
      ]);
      setAllClasses(allRes.data ?? []);
      setMyClasses(mineRes.data ?? []);
      setExams(examsRes.data ?? []);
    } catch (err) {
      setLoadError(err.response?.data?.message || "Couldn't reach the backend. Is the API server running?");
    }
  };

  // Single 20s poll covers classes + enrollments + exams together, so exam
  // status transitions (scheduled -> ongoing -> completed) show up without
  // a manual refresh, and payment/enrollment state stays in sync too.
  const { refresh, refreshing } = useAutoRefresh(loadAll, 20000);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 3500);
    return () => clearTimeout(t);
  }, [banner]);

  const handleEnroll = async (cls) => {
    setEnrollingId(cls.class_id);
    try {
      const { data } = await api.post("/student/enroll", { class_id: cls.class_id });
      if (data.requiresPayment) {
        setPaymentModal({ cls, enrollment_id: data.enrollment_id, amount: data.amount });
      } else {
        setBanner({ type: "success", text: `Enrolled in "${cls.class_name || cls.subject}".` });
        refresh();
      }
    } catch (err) {
      setBanner({ type: "error", text: err.response?.data?.message || "Couldn't enroll. Try again." });
    } finally {
      setEnrollingId(null);
    }
  };

  const handlePaymentDone = () => {
    setPaymentModal(null);
    setBanner({ type: "success", text: "Payment confirmed — you're enrolled!" });
    refresh();
  };

  const handleLogout = () => {
    localStorage.removeItem("ep_token");
    localStorage.removeItem("ep_role");
    localStorage.removeItem("ep_user");
    navigate("/login");
  };

  const handleEnterExam = (examId) => {
    navigate(`/student/exams/${examId}`);
  };

  const handleDownloadResult = async (examId, examTitle) => {
    setDownloadingExamId(examId);
    try {
      const response = await api.get(`/student/exams/${examId}/result/pdf`, {
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(examTitle || "exam").replace(/[^a-z0-9]+/gi, "_")}_result.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const msg = await extractBlobErrorMessage(err, "Couldn't download your result PDF. Try again.");
      setBanner({ type: "error", text: msg });
    } finally {
      setDownloadingExamId(null);
    }
  };

  const activeTabMeta = TABS.find((t) => t.key === tab);
  const ongoingCount = exams.filter((e) => e.status === "ongoing").length;

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} student-root`}>
      <style>{`
        .student-root {
          --ink: #211B33; --ink-soft: #6B6480; --ink-faint: #9C96B3;
          --paper: #F1EEF9; --surface: #FFFFFF; --surface-2: #F6F3FC; --border: #E7E1F5;
          --navy: #6C4FE0; --navy-2: #5B3FD1; --navy-deep: #2E1E82; --navy-soft: #F0EBFC;
          --gold: #6C4FE0; --green: #2E9B6B; --green-soft: #E7F6EE;
          --rose: #C24560; --rose-soft: #FBEAEE; --amber: #B8860B; --amber-soft: #FBF1DC;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
          --sidebar-bg: linear-gradient(190deg, var(--navy) 0%, var(--navy-deep) 100%);
          --sidebar-text: rgba(255,255,255,0.72); --sidebar-text-strong: #ffffff;
          --sidebar-active-bg: rgba(255,255,255,0.14); --sidebar-border: rgba(255,255,255,0.14);
          font-family: var(--sans); color: var(--ink); background: var(--paper); min-height: 100vh;
        }
        .student-root.dark {
          --ink: #EDEAFB; --ink-soft: #A79FC4; --ink-faint: #726A8E;
          --paper: #100C1B; --surface: #1B1630; --surface-2: #241D3D; --border: #34294F;
          --navy: #9B84F5; --navy-2: #B09EF8; --navy-soft: #241D3D;
          --gold: #B09EF8; --green: #6FD9A6; --green-soft: #17301F;
          --rose: #E38AA0; --rose-soft: #341A22; --amber: #E0B24E; --amber-soft: #2E2612;
          --sidebar-bg: linear-gradient(190deg, #1B1630 0%, #0C0916 100%);
          --sidebar-text: var(--ink-soft); --sidebar-text-strong: var(--ink);
          --sidebar-active-bg: rgba(155, 132, 245, 0.16); --sidebar-border: var(--border);
        }
        .student-root * { box-sizing: border-box; }
        .student-root a { color: inherit; text-decoration: none; }
        .student-root button { font-family: inherit; cursor: pointer; }
        .student-root :focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
        .student-root { display: flex; }

        .s-sidebar { width: 252px; flex-shrink: 0; display: flex; flex-direction: column; padding: 18px 14px; position: sticky; top: 0; height: 100vh; background: var(--sidebar-bg); }
        .s-brand { display: flex; align-items: center; gap: 10px; padding: 8px 8px 20px; border-bottom: 1px solid var(--sidebar-border); margin-bottom: 16px; }
        .s-brand-chip { background: #fff; border-radius: 8px; padding: 5px 7px; display: flex; align-items: center; box-shadow: 0 4px 10px -4px rgba(0,0,0,0.3); }
        .s-brand-chip img { width: 18px; height: 18px; object-fit: contain; display: block; }
        .s-brand span { font-family: var(--serif); font-weight: 600; font-size: 16px; color: var(--sidebar-text-strong); }
        .s-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
        .s-nav-btn { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 9px; border: none; background: none; color: var(--sidebar-text); font-size: 13.6px; font-weight: 500; text-align: left; position: relative; }
        .s-nav-btn:hover { background: rgba(255,255,255,0.08); color: var(--sidebar-text-strong); }
        .s-nav-btn.active { background: var(--sidebar-active-bg); color: var(--sidebar-text-strong); font-weight: 600; }
        .s-nav-btn.active::before { content: ""; position: absolute; left: -14px; top: 8px; bottom: 8px; width: 3px; border-radius: 3px; background: #fff; }
        .student-root.dark .s-nav-btn.active::before { background: var(--navy); }
        .s-nav-badge { margin-left: auto; background: #fff; color: var(--navy-deep); font-size: 10.5px; font-family: var(--mono); font-weight: 700; border-radius: 999px; padding: 1px 7px; min-width: 18px; text-align: center; }
        .student-root.dark .s-nav-badge { background: var(--rose); color: #fff; }
        .s-sidebar-foot { border-top: 1px solid var(--sidebar-border); padding-top: 14px; margin-top: 10px; }
        .s-user-row { display: flex; align-items: center; gap: 10px; padding: 4px 10px 14px; }
        .s-user-avatar { width: 32px; height: 32px; border-radius: 50%; background: #fff; color: var(--navy-deep); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
        .student-root.dark .s-user-avatar { background: var(--navy); color: #fff; }
        .s-user-row div b { color: var(--sidebar-text-strong); display: block; font-size: 12.8px; font-weight: 600; line-height: 1.3; }
        .s-user-row div span { color: var(--sidebar-text); font-size: 11px; }
        .s-logout { display: flex; align-items: center; gap: 8px; width: 100%; padding: 9px 12px; border-radius: 9px; border: none; background: none; color: rgba(255,255,255,0.65); font-size: 13px; font-weight: 600; }
        .student-root.dark .s-logout { color: var(--rose); }
        .s-logout:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .student-root.dark .s-logout:hover { background: var(--rose-soft); }

        .s-main { flex: 1; min-width: 0; }
        .s-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 22px 34px 18px; flex-wrap: wrap; }
        .s-breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink-faint); margin-bottom: 4px; }
        .s-title { font-family: var(--serif); font-size: 23px; font-weight: 600; }
        .s-subtitle { font-size: 12.5px; color: var(--ink-soft); margin-top: 3px; }
        .s-content { padding: 6px 34px 60px; max-width: 1120px; }

        .ep-cta { background: var(--navy); color: #fff; padding: 9px 16px; border-radius: 8px; font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy); display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta.sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
        .ep-cta:disabled { opacity: 0.55; cursor: not-allowed; }
        .ep-theme-btn { width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); display: flex; align-items: center; justify-content: center; color: var(--ink-soft); flex-shrink: 0; }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }

        .s-banner { position: fixed; top: 20px; right: 24px; z-index: 100; padding: 12px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 500; box-shadow: 0 12px 30px -10px rgba(0,0,0,0.3); display: flex; align-items: center; gap: 8px; max-width: 360px; }
        .s-banner.success { background: var(--green-soft); color: var(--green); }
        .s-banner.error { background: var(--rose-soft); color: var(--rose); }
        .load-error { display: flex; align-items: center; gap: 10px; background: var(--rose-soft); color: var(--rose); padding: 12px 14px; border-radius: 10px; font-size: 13.5px; margin-bottom: 20px; }

        .empty-state { padding: 50px 20px; text-align: center; color: var(--ink-faint); font-size: 13.8px; background: var(--surface); border: 1px dashed var(--border); border-radius: 14px; }
        .empty-state svg { margin-bottom: 10px; color: var(--ink-faint); }

        .class-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; }
        .class-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px;
          display: flex; flex-direction: column; gap: 12px;
          box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10);
        }
        .class-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
        .class-subject-chip { width: 36px; height: 36px; border-radius: 9px; background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .class-name { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 2px; }
        .class-grade { font-size: 12.3px; color: var(--ink-soft); }
        .class-teacher { font-size: 12px; color: var(--ink-faint); margin-top: 2px; }
        .class-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 10px; border-top: 1px solid var(--border); gap: 10px; }
        .class-fee { font-family: var(--mono); font-size: 13px; font-weight: 600; color: var(--ink); }
        .ep-badge { font-family: var(--mono); font-size: 10.5px; padding: 3px 9px; border-radius: 999px; display: inline-flex; align-items: center; gap: 5px; text-transform: uppercase; letter-spacing: 0.04em; }
        .ep-badge.enrolled { background: var(--green-soft); color: var(--green); }
        .ep-badge.pending { background: var(--amber-soft); color: var(--amber); }

        .modal-backdrop { position: fixed; inset: 0; background: rgba(20, 16, 31, 0.5); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; }
        .modal-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; max-width: 420px; width: 100%; }
        .modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
        .modal-head h3 { font-family: var(--serif); font-size: 19px; color: var(--ink); }
        .modal-close { border: none; background: none; color: var(--ink-faint); cursor: pointer; display: flex; }
        .modal-close:hover { color: var(--ink); }
        .modal-box p { font-size: 13.8px; color: var(--ink-soft); line-height: 1.55; }
        .modal-amount { font-family: var(--mono); font-size: 26px; font-weight: 700; color: var(--navy); margin: 14px 0; }
        .dev-warning {
          display: flex; gap: 9px; background: var(--amber-soft); color: var(--amber); border: 1px dashed var(--amber);
          padding: 12px 13px; border-radius: 10px; font-size: 12.3px; line-height: 1.5; margin: 16px 0;
        }
        .dev-warning svg { flex-shrink: 0; margin-top: 1px; }
        .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px; }

        .ep-spinner { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--navy); animation: ep-spin 0.7s linear infinite; margin: 0 auto 10px; }
        @keyframes ep-spin { to { transform: rotate(360deg); } }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }

        @media (max-width: 900px) {
          .s-sidebar { display: none; }
          .s-content { padding: 6px 18px 50px; }
          .s-topbar { padding: 18px 18px 14px; }
        }
      `}</style>

      <aside className="s-sidebar">
        <div className="s-brand">
          <div className="s-brand-chip"><img src={logoIcon} alt="" /></div>
          <span>ExamPoint</span>
        </div>
        <nav className="s-nav">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} className={`s-nav-btn ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>
              <Icon size={16} />
              {label}
              {key === "mine" && myClasses.length > 0 && <span className="s-nav-badge">{myClasses.length}</span>}
              {key === "exams" && ongoingCount > 0 && (
                <span className="s-nav-badge" style={{ background: "var(--rose)", color: "#fff" }}>
                  {ongoingCount}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="s-sidebar-foot">
          <div className="s-user-row">
            <div className="s-user-avatar">{(studentUser.name || "S")[0]?.toUpperCase()}</div>
            <div>
              <b>{studentUser.name || studentUser.email || "Student"}</b>
              <span>Student</span>
            </div>
          </div>
          <button className="s-logout" onClick={handleLogout}><LogOut size={15} /> Log out</button>
        </div>
      </aside>

      <main className="s-main">
        <div className="s-topbar">
          <div>
            <div className="s-breadcrumb"><LayoutGrid size={12} /> Student <ChevronRight size={12} /> {activeTabMeta?.label}</div>
            <div className="s-title">{activeTabMeta?.label}</div>
            <div className="s-subtitle">
              {tab === "browse"
                ? `${allClasses.length} classes available`
                : tab === "mine"
                ? `${myClasses.length} class${myClasses.length === 1 ? "" : "es"} enrolled`
                : `${exams.length} exam${exams.length === 1 ? "" : "s"} · ${ongoingCount} ongoing now`}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="ep-cta ghost sm" onClick={refresh} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? "ep-spin-icon" : ""} /> Refresh
            </button>
            <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        <div className="s-content">
          {loadError && (
            <div className="load-error">
              <span style={{ flex: 1 }}>{loadError}</span>
              <button className="ep-cta sm ghost" onClick={refresh}>Retry</button>
            </div>
          )}

          {refreshing && allClasses.length === 0 && myClasses.length === 0 && exams.length === 0 ? (
            <div className="empty-state"><div className="ep-spinner" />Loading…</div>
          ) : tab === "browse" ? (
            allClasses.length === 0 ? (
              <div className="empty-state">
                <Compass size={26} />
                <div>No classes have been created yet — check back soon.</div>
              </div>
            ) : (
              <div className="class-grid">
                {allClasses.map((c) => (
                  <div className="class-card" key={c.class_id}>
                    <div className="class-card-top">
                      <div className="class-subject-chip"><BookOpen size={16} /></div>
                      {c.is_enrolled && <span className="ep-badge enrolled"><CheckCircle2 size={11} /> Enrolled</span>}
                    </div>
                    <div>
                      <div className="class-name">{c.class_name || c.subject}</div>
                      <div className="class-grade">{c.subject} · {c.grade}</div>
                      <div className="class-teacher">by {c.teacher_name}</div>
                    </div>
                    <div className="class-footer">
                      <span className="class-fee"><Coins size={12} style={{ verticalAlign: -1, marginRight: 4 }} />{formatLKR(c.fee)}</span>
                      {!c.is_enrolled && (
                        <button
                          className="ep-cta sm"
                          onClick={() => handleEnroll(c)}
                          disabled={enrollingId === c.class_id}
                        >
                          {enrollingId === c.class_id ? <Loader2 size={13} className="ep-spin-icon" /> : "Enroll"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : tab === "mine" ? (
            myClasses.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={26} />
                <div style={{ marginBottom: 14 }}>You haven't enrolled in any classes yet.</div>
                <button className="ep-cta sm" onClick={() => setTab("browse")} style={{ margin: "0 auto" }}>
                  <Compass size={14} /> Browse classes
                </button>
              </div>
            ) : (
              <div className="class-grid">
                {myClasses.map((c) => (
                  <div className="class-card" key={c.enrollment_id}>
                    <div className="class-card-top">
                      <div className="class-subject-chip"><BookOpen size={16} /></div>
                      <span className="ep-badge enrolled"><CheckCircle2 size={11} /> Enrolled</span>
                    </div>
                    <div>
                      <div className="class-name">{c.class_name || c.subject}</div>
                      <div className="class-grade">{c.subject} · {c.grade}</div>
                      <div className="class-teacher">by {c.teacher_name}</div>
                    </div>
                    <div className="class-footer">
                      <span className="class-fee"><Coins size={12} style={{ verticalAlign: -1, marginRight: 4 }} />{formatLKR(c.fee)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <ExamsList
              exams={exams}
              onEnter={handleEnterExam}
              onDownload={handleDownloadResult}
              downloadingExamId={downloadingExamId}
              onRefresh={refresh}
            />
          )}
        </div>
      </main>

      {banner && (
        <div className={`s-banner ${banner.type}`}>
          {banner.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          {banner.text}
        </div>
      )}

      {paymentModal && (
        <PaymentModal
          data={paymentModal}
          onClose={() => setPaymentModal(null)}
          onDone={handlePaymentDone}
        />
      )}
    </div>
  );
}

function PaymentModal({ data, onClose, onDone }) {
  const [status, setStatus] = useState("idle"); // idle | loading-sdk | opening | confirming | error
  const [error, setError] = useState("");

  const handlePay = async () => {
    setError("");
    setStatus("loading-sdk");
    try {
      const payhere = await loadPayHereScript();
      const { data: payload } = await api.post(`/student/enroll/${data.enrollment_id}/checkout`);

      payhere.onCompleted = async () => {
        setStatus("confirming");
        try {
          await api.post(`/student/enroll/${data.enrollment_id}/confirm-payment`);
          onDone();
        } catch (err) {
          setStatus("error");
          setError(err.response?.data?.message || "Payment succeeded but confirming it failed. Try Refresh shortly.");
        }
      };
      payhere.onDismissed = () => {
        setStatus("idle");
        setError("Payment window closed before completing. You can try again.");
      };
      payhere.onError = (msg) => {
        setStatus("error");
        setError(typeof msg === "string" ? msg : "PayHere reported an error. Try again.");
      };

      setStatus("opening");
      payhere.startPayment(payload);
    } catch (err) {
      setStatus("error");
      setError(err.response?.data?.message || err.message || "Couldn't start checkout. Try again.");
    }
  };

  const busy = status === "loading-sdk" || status === "opening" || status === "confirming";

  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Enrollment fee</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close" disabled={busy}><X size={18} /></button>
        </div>
        <p>{data.cls.class_name || data.cls.subject} — {data.cls.subject} · {data.cls.grade}</p>
        <div className="modal-amount">{formatLKR(data.amount)}</div>

        {status === "confirming" && (
          <p style={{ color: "var(--ink-soft)", fontSize: 12.8, display: "flex", alignItems: "center", gap: 6 }}>
            <Loader2 size={13} className="ep-spin-icon" /> Confirming your payment with the server…
          </p>
        )}
        {error && <p style={{ color: "var(--rose)", fontSize: 12.8 }}>{error}</p>}

        <div className="modal-actions">
          <button className="ep-cta ghost sm" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="ep-cta sm" onClick={handlePay} disabled={busy}>
            {busy ? <Loader2 size={14} className="ep-spin-icon" /> : "Pay with PayHere"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Live exam list (Exams tab) ---------------- */

function useNow(tickMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [tickMs]);
  return now;
}

function formatCountdown(ms) {
  if (ms <= 0) return "0s";
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function ExamsList({ exams, onEnter, onDownload, downloadingExamId, onRefresh }) {
  const now = useNow(1000);

  // Remembers, per exam, which status we've already fired a refresh for —
  // so a transition (scheduled -> ongoing, or ongoing -> completed) only
  // triggers one refetch, not one every tick while waiting for the
  // network round trip to land.
  const triggeredForStatusRef = useRef({});

  useEffect(() => {
    let needsRefresh = false;

    for (const exam of exams) {
      const start = new Date(`${exam.exam_date}T${exam.start_time}`).getTime();
      const end = new Date(`${exam.exam_date}T${exam.end_time}`).getTime();
      const alreadyTriggered = triggeredForStatusRef.current[exam.exam_id] === exam.status;
      if (alreadyTriggered) continue;

      const startingNow = exam.status === "scheduled" && now >= start;
      const endingNow = exam.status === "ongoing" && now >= end;

      if (startingNow || endingNow) {
        triggeredForStatusRef.current[exam.exam_id] = exam.status;
        needsRefresh = true;
      }
    }

    if (needsRefresh) onRefresh();
  }, [now, exams, onRefresh]);

  if (exams.length === 0) {
    return (
      <div className="empty-state">
        <ClipboardList size={26} />
        <div>No exams scheduled yet for your enrolled classes.</div>
      </div>
    );
  }

  const sorted = [...exams].sort((a, b) => {
    const order = { ongoing: 0, scheduled: 1, completed: 2 };
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    return new Date(`${a.exam_date}T${a.start_time}`) - new Date(`${b.exam_date}T${b.start_time}`);
  });

  return (
    <div className="class-grid">
      {sorted.map((exam) => (
        <ExamCard
          key={exam.exam_id}
          exam={exam}
          now={now}
          onEnter={onEnter}
          onDownload={onDownload}
          downloadingExamId={downloadingExamId}
        />
      ))}
    </div>
  );
}

function ExamCard({ exam, now, onEnter, onDownload, downloadingExamId }) {
  const start = new Date(`${exam.exam_date}T${exam.start_time}`).getTime();
  const end = new Date(`${exam.exam_date}T${exam.end_time}`).getTime();
  const hasSubmission = !!exam.submission_id;
  const isDownloading = downloadingExamId === exam.exam_id;

  let badge, timerLine, action;

  if (exam.status === "scheduled") {
    badge = <span className="ep-badge pending"><Timer size={11} /> Upcoming</span>;
    timerLine = `Starts in ${formatCountdown(start - now)}`;
    action = (
      <button className="ep-cta sm ghost" disabled>
        <Timer size={13} /> Not started
      </button>
    );
  } else if (exam.status === "ongoing") {
    badge = <span className="ep-badge enrolled"><PlayCircle size={11} /> Ongoing</span>;
    timerLine = hasSubmission ? "Already submitted" : `Ends in ${formatCountdown(end - now)}`;
    action = hasSubmission ? (
      <button className="ep-cta sm ghost" disabled>Submitted</button>
    ) : (
      <button className="ep-cta sm" onClick={() => onEnter(exam.exam_id)}>
        <PlayCircle size={13} /> Enter exam
      </button>
    );
  } else {
    badge = <span className="ep-badge" style={{ background: "var(--surface-2)", color: "var(--ink-faint)" }}>Completed</span>;
    if (hasSubmission) {
      timerLine = `Score: ${exam.score} / ${exam.total_questions}`;
      action = (
        <button
          className="ep-cta sm ghost"
          onClick={() => onDownload(exam.exam_id, exam.title)}
          disabled={isDownloading}
        >
          {isDownloading ? (
            <Loader2 size={13} className="ep-spin-icon" />
          ) : (
            <Download size={13} />
          )}
          {isDownloading ? " Preparing…" : " Result PDF"}
        </button>
      );
    } else {
      timerLine = "You didn't take this exam";
      action = null;
    }
  }

  return (
    <div className="class-card">
      <div className="class-card-top">
        <div className="class-subject-chip"><ClipboardList size={16} /></div>
        {badge}
      </div>
      <div>
        <div className="class-name">{exam.title}</div>
        <div className="class-grade">{exam.subject} · {exam.grade}{exam.class_name ? ` · ${exam.class_name}` : ""}</div>
        <div className="class-teacher">{exam.exam_date} · {exam.start_time.slice(0, 5)}–{exam.end_time.slice(0, 5)}</div>
      </div>
      <div className="class-footer">
        <span style={{ fontSize: 12.3, color: "var(--ink-soft)" }}>{timerLine}</span>
        {action}
      </div>
    </div>
  );
}