import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  RefreshCw,
  Trophy,
  Mail,
  Hash,
  Download,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";

/**
 * Exam results — one row per student submission, sorted by score.
 * Only meaningful once students have actually sat the exam (a separate
 * module that hasn't been built yet), so an empty list here is correct and
 * expected until then — not a bug.
 *
 * Backend: GET /api/teacher/exams/:examId/results -> { exam, results: [...] }
 */

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}

export default function ResultsPage() {
  const { classId, examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const clsFromState = location.state?.cls;
  const examFromState = location.state?.exam;

  const [exam, setExam] = useState(examFromState || null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadResults = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await api.get(`/teacher/exams/${examId}/results`);
      setExam(data.exam);
      setResults(data.results ?? []);
    } catch (err) {
      setLoadError(err.response?.data?.message || "Couldn't load results for this exam.");
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => { loadResults(); }, [loadResults]);

  const average = results.length
    ? (results.reduce((sum, r) => sum + (r.score / (r.total_questions || 1)) * 100, 0) / results.length).toFixed(1)
    : null;

    const [downloading, setDownloading] = useState(false);

const handleDownloadPDF = async () => {
  setDownloading(true);
  try {
    const response = await api.get(`/teacher/exams/${examId}/results/pdf`, {
      responseType: "blob",
    });
    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(exam?.title || "exam").replace(/[^a-z0-9]+/gi, "_")}_results.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    setLoadError("Failed to download the PDF. Please try again.");
  } finally {
    setDownloading(false);
  }
};
  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} results-root`}>
      <style>{`
        .results-root {
          --ink: #211B33; --ink-soft: #6B6480; --ink-faint: #9C96B3;
          --paper-bg: #F1EEF9; --surface: #FFFFFF; --surface-2: #F6F3FC; --border: #E7E1F5;
          --navy: #6C4FE0; --navy-2: #5B3FD1; --navy-soft: #F0EBFC;
          --green: #2E9B6B; --green-soft: #E7F6EE; --rose: #C24560; --rose-soft: #FBEAEE;
          --amber: #B8860B; --amber-soft: #FBF1DC;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
          font-family: var(--sans); color: var(--ink); background: var(--paper-bg); min-height: 100vh;
        }
        .results-root.dark {
          --ink: #EDEAFB; --ink-soft: #A79FC4; --ink-faint: #726A8E;
          --paper-bg: #100C1B; --surface: #1B1630; --surface-2: #241D3D; --border: #34294F;
          --navy: #9B84F5; --navy-2: #B09EF8; --navy-soft: #241D3D;
          --green: #6FD9A6; --green-soft: #17301F; --rose: #E38AA0; --rose-soft: #341A22;
          --amber: #E0B24E; --amber-soft: #2E2612;
        }
        .results-root * { box-sizing: border-box; }
        .results-root a { color: inherit; text-decoration: none; }
        .results-root button { font-family: inherit; cursor: pointer; }
        .results-root :focus-visible { outline: 2px solid var(--navy); outline-offset: 2px; }

        .rp-topbar {
          position: sticky; top: 0; z-index: 20; background: var(--surface); border-bottom: 1px solid var(--border);
          display: flex; align-items: center; justify-content: space-between; padding: 16px 32px; gap: 16px; flex-wrap: wrap;
        }
        .rp-breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink-faint); margin-bottom: 3px; }
        .rp-breadcrumb a:hover { color: var(--navy); }
        .rp-title { font-family: var(--serif); font-size: 19px; font-weight: 600; }
        .rp-sub { font-size: 12px; color: var(--ink-soft); }

        .ep-cta { background: var(--navy); color: #fff; padding: 9px 16px; border-radius: 8px; font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy); display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta.sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
        .ep-cta:disabled { opacity: 0.55; cursor: not-allowed; }
        .ep-theme-btn { width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); display: flex; align-items: center; justify-content: center; color: var(--ink-soft); flex-shrink: 0; }
        .ep-theme-btn:hover { color: var(--navy); border-color: var(--navy); }

        .rp-content { max-width: 860px; margin: 0 auto; padding: 28px 24px 80px; }
        .rp-error-banner { display: flex; align-items: center; gap: 10px; background: var(--rose-soft); color: var(--rose); padding: 12px 14px; border-radius: 10px; font-size: 13.5px; margin-bottom: 20px; }

        .rp-stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
        .rp-stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10); }
        .rp-stat-num { font-family: var(--mono); font-size: 22px; font-weight: 600; margin-bottom: 4px; }
        .rp-stat-label { font-size: 12px; color: var(--ink-soft); }

        .ep-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10); }
        .empty-state { padding: 50px 20px; text-align: center; color: var(--ink-faint); font-size: 13.8px; }
        .empty-state svg { margin-bottom: 10px; color: var(--ink-faint); }

        .result-row { display: flex; align-items: center; gap: 14px; padding: 14px 18px; border-bottom: 1px solid var(--border); }
        .result-row:last-child { border-bottom: none; }
        .result-row:hover { background: var(--surface-2); }
        .result-rank { width: 26px; text-align: center; font-family: var(--mono); font-size: 12px; color: var(--ink-faint); flex-shrink: 0; }
        .result-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; justify-content: center; font-size: 12.5px; font-weight: 700; flex-shrink: 0; }
        .result-main { flex: 1; min-width: 0; }
        .result-name { font-size: 14px; font-weight: 600; color: var(--ink); margin-bottom: 2px; }
        .result-meta { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; color: var(--ink-soft); }
        .result-meta span { display: inline-flex; align-items: center; gap: 4px; }
        .result-score { font-family: var(--mono); font-size: 15px; font-weight: 700; text-align: right; min-width: 70px; }
        .result-score.pass { color: var(--green); }
        .result-score.fail { color: var(--rose); }
        .result-pct { font-size: 11px; color: var(--ink-faint); text-align: right; }

        .ep-spinner { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--navy); animation: ep-spin 0.7s linear infinite; margin: 0 auto 10px; }
        @keyframes ep-spin { to { transform: rotate(360deg); } }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }

        @media (max-width: 700px) {
          .rp-topbar { padding: 14px 18px; }
          .rp-content { padding: 22px 14px 70px; }
          .rp-stat-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="rp-topbar">
        <div>
          <div className="rp-breadcrumb">
            <Link to="/teacher">Teacher</Link> <ChevronRight size={11} />
            <Link to={`/teacher/classes/${classId}`}>{clsFromState?.class_name || clsFromState?.subject || "Class"}</Link>
            <ChevronRight size={11} /> Results
          </div>
          <div className="rp-title">{exam?.title || "Exam results"}</div>
          <div className="rp-sub">{results.length} submission{results.length === 1 ? "" : "s"}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="ep-cta ghost sm" onClick={() => navigate(`/teacher/classes/${classId}`)}>
            <ChevronLeft size={14} /> Back to class
          </button>
          <button className="ep-cta ghost sm" onClick={loadResults} disabled={loading}>
            <RefreshCw size={14} className={loading ? "ep-spin-icon" : ""} /> Refresh
          </button>
          <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      <div className="rp-content">
        {loadError && <div className="rp-error-banner">{loadError}</div>}

        {loading ? (
          <div className="empty-state"><div className="ep-spinner" />Loading results…</div>
        ) : (
          <>
            <div className="rp-stat-row">
              <div className="rp-stat-card">
                <div className="rp-stat-num">{results.length}</div>
                <div className="rp-stat-label">Submissions</div>
              </div>
              <div className="rp-stat-card">
                <div className="rp-stat-num">{average !== null ? `${average}%` : "—"}</div>
                <div className="rp-stat-label">Class average</div>
              </div>
              <div className="rp-stat-card">
                <div className="rp-stat-num">{results[0] ? `${results[0].score}/${results[0].total_questions}` : "—"}</div>
                <div className="rp-stat-label">Top score</div>
              </div>
            </div>

            <div className="ep-card">
              {results.length === 0 ? (
                <div className="empty-state">
                  <Trophy size={26} />
                  <div>No students have submitted this exam yet.</div>
                </div>
              ) : (
                results.map((r, i) => {
                  const pct = r.total_questions ? Math.round((r.score / r.total_questions) * 100) : 0;
                  return (
                    <div className="result-row" key={r.submission_id}>
                      <div className="result-rank">#{i + 1}</div>
                      <div className="result-avatar">{initials(r.name)}</div>
                      <div className="result-main">
                        <div className="result-name">{r.name}</div>
                        <div className="result-meta">
                          <span><Mail size={11} /> {r.email}</span>
                          {r.registration_number && <span><Hash size={11} /> {r.registration_number}</span>}
                        </div>
                      </div>
                      <div>
                        <div className={`result-score ${pct >= 40 ? "pass" : "fail"}`}>
                          {r.score}/{r.total_questions}
                        </div>
                        <div className="result-pct">{pct}%</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

                      {results.length > 0 && (
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button className="ep-cta ghost sm" onClick={handleDownloadPDF} disabled={downloading}>
                <Download size={13} className={downloading ? "ep-spin-icon" : ""} />
                {downloading ? " Generating…" : " Download as PDF"}
              </button>
            </div>
          )}
          </>
        )}
      </div>
    </div>
  );
}
