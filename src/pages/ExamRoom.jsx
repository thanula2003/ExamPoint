//ExamRoom.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";

/**
 * Route: /student/exams/:examId
 * Add to your router: <Route path="/student/exams/:examId" element={<ExamRoom />} />
 *
 * FLOW
 *  1. GET /student/exams/:examId -> exam meta + own submission (if any)
 *     - submission exists          -> "done" (show score, no re-entry)
 *     - status === "scheduled"     -> "waiting" (live countdown to start_time)
 *     - status === "ongoing"       -> fetch questions immediately
 *     - status === "completed"     -> "missed" (never took it)
 *  2. Once "waiting" hits start_time, auto-fetch GET .../questions (options
 *     only, no correct_option — server enforces this, this is not a UI-only rule).
 *  3. Local timer counts down to end_time. Hitting 0 triggers an auto-submit
 *     (auto: true) with whatever's answered so far — matches the 15s grace
 *     window the backend already allows for this.
 *  4. Manual submit asks for confirmation, then POSTs the same endpoint.
 */

function useNow(tickMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [tickMs]);
  return now;
}

function formatClock(ms) {
  if (ms <= 0) return "00:00";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function formatCountdownLong(ms) {
  if (ms <= 0) return "starting now…";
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

export default function ExamRoom() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const now = useNow(1000);

  const [phase, setPhase] = useState("loading"); // loading | waiting | active | submitting | done | missed | error
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const submittingRef = useRef(false);
  const fetchingQuestionsRef = useRef(false);

  const loadQuestions = useCallback(async () => {
    if (fetchingQuestionsRef.current) return;
    fetchingQuestionsRef.current = true;
    try {
      const { data } = await api.get(`/student/exams/${examId}/questions`);
      setExam((prev) => ({ ...prev, ...data.exam }));
      setQuestions(data.questions);
      setPhase("active");
    } catch (err) {
      if (err.response?.status === 403) {
        // Not started yet (clock skew), already submitted, or ended — resync from meta.
        // eslint-disable-next-line no-use-before-define
        loadExamMeta();
      } else {
        setError(err.response?.data?.message || "Couldn't load exam questions.");
        setPhase("error");
      }
    } finally {
      fetchingQuestionsRef.current = false;
    }
  }, [examId]);

  const loadExamMeta = useCallback(async () => {
    try {
      const { data } = await api.get(`/student/exams/${examId}`);
      setExam(data);
      if (data.submission) {
        setResult(data.submission);
        setPhase("done");
      } else if (data.status === "scheduled") {
        setPhase("waiting");
      } else if (data.status === "ongoing") {
        loadQuestions();
      } else {
        setPhase("missed");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load this exam.");
      setPhase("error");
    }
  }, [examId, loadQuestions]);

  useEffect(() => { loadExamMeta(); }, [loadExamMeta]);

  // While waiting, once the start time passes, start pulling questions.
  useEffect(() => {
    if (phase !== "waiting" || !exam) return;
    const start = new Date(`${exam.exam_date}T${exam.start_time}`).getTime();
    if (now >= start) loadQuestions();
  }, [phase, exam, now, loadQuestions]);

  const handleSubmit = useCallback(async (auto = false) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setPhase("submitting");
    try {
      const payload = {
        answers: Object.entries(answers).map(([question_id, selected_option]) => ({
          question_id: Number(question_id),
          selected_option,
        })),
        auto,
      };
      const { data } = await api.post(`/student/exams/${examId}/submit`, payload);
      setResult(data);
      setPhase("done");
    } catch (err) {
      if (err.response?.status === 409) {
        loadExamMeta();
        return;
      }
      setError(err.response?.data?.message || "Couldn't submit the exam.");
      setPhase("error");
    } finally {
      submittingRef.current = false;
      setConfirmSubmit(false);
    }
  }, [answers, examId, loadExamMeta]);

  // Auto-submit once end time passes while actively taking it.
  useEffect(() => {
    if (phase !== "active" || !exam) return;
    const end = new Date(`${exam.exam_date}T${exam.end_time}`).getTime();
    if (now >= end) handleSubmit(true);
  }, [phase, exam, now, handleSubmit]);

  // Warn before an accidental tab close / reload mid-exam.
  useEffect(() => {
    if (phase !== "active") return;
    const handler = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [phase]);

  const answeredCount = Object.keys(answers).length;
  const endMs = exam ? new Date(`${exam.exam_date}T${exam.end_time}`).getTime() : null;
  const startMs = exam ? new Date(`${exam.exam_date}T${exam.start_time}`).getTime() : null;

  const q = questions[current];

  const selectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} examroom-root`}>
      <style>{`
        .examroom-root {
          --ink: #211B33; --ink-soft: #6B6480; --ink-faint: #9C96B3;
          --paper: #F1EEF9; --surface: #FFFFFF; --surface-2: #F6F3FC; --border: #E7E1F5;
          --navy: #6C4FE0; --navy-2: #5B3FD1; --navy-deep: #2E1E82; --navy-soft: #F0EBFC;
          --green: #2E9B6B; --green-soft: #E7F6EE;
          --rose: #C24560; --rose-soft: #FBEAEE; --amber: #B8860B; --amber-soft: #FBF1DC;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
          font-family: var(--sans); color: var(--ink); background: var(--paper); min-height: 100vh;
        }
        .examroom-root.dark {
          --ink: #EDEAFB; --ink-soft: #A79FC4; --ink-faint: #726A8E;
          --paper: #100C1B; --surface: #1B1630; --surface-2: #241D3D; --border: #34294F;
          --navy: #9B84F5; --navy-2: #B09EF8; --navy-soft: #241D3D;
          --green: #6FD9A6; --green-soft: #17301F;
          --rose: #E38AA0; --rose-soft: #341A22; --amber: #E0B24E; --amber-soft: #2E2612;
        }
        .examroom-root * { box-sizing: border-box; }
        .examroom-root button { font-family: inherit; cursor: pointer; }

        .er-topbar {
          position: sticky; top: 0; z-index: 20; background: var(--surface); border-bottom: 1px solid var(--border);
          display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 28px;
        }
        .er-topbar-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
        .er-icon-chip { width: 36px; height: 36px; border-radius: 9px; background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .er-title { font-family: var(--serif); font-size: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .er-subtitle { font-size: 12px; color: var(--ink-soft); }
        .er-timer {
          font-family: var(--mono); font-size: 20px; font-weight: 700; padding: 8px 16px; border-radius: 10px;
          background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; gap: 8px; flex-shrink: 0;
        }
        .er-timer.urgent { background: var(--rose-soft); color: var(--rose); }

        .er-body { max-width: 1000px; margin: 0 auto; padding: 26px 28px 60px; display: flex; gap: 22px; align-items: flex-start; }
        .er-main { flex: 1; min-width: 0; }
        .er-palette { width: 220px; flex-shrink: 0; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 16px; position: sticky; top: 84px; }
        .er-palette-title { font-size: 12.5px; font-weight: 600; color: var(--ink-soft); margin-bottom: 10px; }
        .er-palette-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-bottom: 14px; }
        .er-palette-btn {
          aspect-ratio: 1; border-radius: 7px; border: 1px solid var(--border); background: var(--surface-2);
          color: var(--ink-soft); font-size: 12px; font-family: var(--mono); font-weight: 600;
          display: flex; align-items: center; justify-content: center;
        }
        .er-palette-btn.answered { background: var(--green-soft); color: var(--green); border-color: var(--green); }
        .er-palette-btn.current { outline: 2px solid var(--navy); outline-offset: 1px; }
        .er-progress-label { font-size: 12px; color: var(--ink-soft); margin-bottom: 4px; }
        .er-progress-track { height: 6px; border-radius: 4px; background: var(--surface-2); overflow: hidden; margin-bottom: 16px; }
        .er-progress-fill { height: 100%; background: var(--navy); }

        .er-qcard { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; }
        .er-qnum { font-family: var(--mono); font-size: 12px; color: var(--navy); font-weight: 700; margin-bottom: 10px; }
        .er-qtext { font-size: 16.5px; font-weight: 600; line-height: 1.5; margin-bottom: 22px; }
        .er-options { display: flex; flex-direction: column; gap: 10px; }
        .er-option {
          display: flex; align-items: center; gap: 12px; padding: 13px 16px; border-radius: 11px;
          border: 1.5px solid var(--border); background: var(--surface-2); text-align: left; font-size: 14px; color: var(--ink);
        }
        .er-option:hover { border-color: var(--navy); }
        .er-option.selected { border-color: var(--navy); background: var(--navy-soft); font-weight: 600; }
        .er-option-letter {
          width: 26px; height: 26px; border-radius: 50%; background: var(--surface); border: 1.5px solid var(--border);
          display: flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: 12px; font-weight: 700; flex-shrink: 0;
        }
        .er-option.selected .er-option-letter { background: var(--navy); color: #fff; border-color: var(--navy); }

        .er-nav-row { display: flex; align-items: center; justify-content: space-between; margin-top: 20px; gap: 10px; }
        .ep-cta { background: var(--navy); color: #fff; padding: 10px 18px; border-radius: 9px; font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy); display: inline-flex; align-items: center; gap: 6px; }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta:disabled { opacity: 0.5; cursor: not-allowed; }
        .ep-cta.danger { background: var(--rose); border-color: var(--rose); }
        .ep-cta.danger:hover { background: #A83450; }

        .er-center-screen { max-width: 480px; margin: 90px auto; text-align: center; padding: 0 20px; }
        .er-center-icon { width: 62px; height: 62px; border-radius: 50%; background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
        .er-center-title { font-family: var(--serif); font-size: 22px; font-weight: 600; margin-bottom: 8px; }
        .er-center-sub { font-size: 13.8px; color: var(--ink-soft); line-height: 1.6; margin-bottom: 22px; }
        .er-countdown-big { font-family: var(--mono); font-size: 34px; font-weight: 700; color: var(--navy); margin-bottom: 22px; }
        .er-score-big { font-family: var(--mono); font-size: 46px; font-weight: 700; color: var(--navy); margin-bottom: 6px; }

        .modal-backdrop { position: fixed; inset: 0; background: rgba(20, 16, 31, 0.5); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; }
        .modal-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; max-width: 380px; width: 100%; }
        .modal-box h3 { font-family: var(--serif); font-size: 18px; margin-bottom: 10px; }
        .modal-box p { font-size: 13.5px; color: var(--ink-soft); line-height: 1.55; margin-bottom: 18px; }
        .modal-actions { display: flex; gap: 10px; justify-content: flex-end; }

        .ep-spin-icon { animation: er-spin 0.8s linear infinite; }
        @keyframes er-spin { to { transform: rotate(360deg); } }

        @media (max-width: 780px) {
          .er-body { flex-direction: column; padding: 20px 16px 50px; }
          .er-palette { width: 100%; position: static; }
          .er-topbar { padding: 12px 16px; }
        }
      `}</style>

      {phase === "loading" && (
        <div className="er-center-screen">
          <Loader2 size={28} className="ep-spin-icon" style={{ color: "var(--navy)" }} />
          <p style={{ marginTop: 14, color: "var(--ink-soft)", fontSize: 13.8 }}>Loading exam…</p>
        </div>
      )}

      {phase === "error" && (
        <div className="er-center-screen">
          <div className="er-center-icon" style={{ background: "var(--rose-soft)", color: "var(--rose)" }}>
            <AlertTriangle size={26} />
          </div>
          <div className="er-center-title">Couldn't load this exam</div>
          <div className="er-center-sub">{error}</div>
          <button className="ep-cta" onClick={() => navigate("/student")}>
            <ArrowLeft size={15} /> Back to dashboard
          </button>
        </div>
      )}

      {phase === "waiting" && exam && (
        <div className="er-center-screen">
          <div className="er-center-icon"><Clock size={26} /></div>
          <div className="er-center-title">{exam.title}</div>
          <div className="er-center-sub">
            {exam.subject} · {exam.grade}{exam.class_name ? ` · ${exam.class_name}` : ""}
            <br />Stay on this page — it starts automatically.
          </div>
          <div className="er-countdown-big">{formatCountdownLong(startMs - now)}</div>
          <button className="ep-cta ghost" onClick={() => navigate("/student")}>
            <ArrowLeft size={15} /> Back to exams
          </button>
        </div>
      )}

      {phase === "missed" && exam && (
        <div className="er-center-screen">
          <div className="er-center-icon" style={{ background: "var(--amber-soft)", color: "var(--amber)" }}>
            <AlertTriangle size={26} />
          </div>
          <div className="er-center-title">This exam has ended</div>
          <div className="er-center-sub">
            {exam.title} was open on {exam.exam_date} from {exam.start_time?.slice(0, 5)} to {exam.end_time?.slice(0, 5)}.
            No submission was recorded for you.
          </div>
          <button className="ep-cta" onClick={() => navigate("/student")}>
            <ArrowLeft size={15} /> Back to dashboard
          </button>
        </div>
      )}

      {phase === "done" && exam && result && (
        <div className="er-center-screen">
          <div className="er-center-icon" style={{ background: "var(--green-soft)", color: "var(--green)" }}>
            <CheckCircle2 size={26} />
          </div>
          <div className="er-center-title">Submitted</div>
          <div className="er-center-sub">{exam.title}</div>
          <div className="er-score-big">{result.score} / {result.total_questions}</div>
          <div className="er-center-sub">
            {Math.round((result.score / Math.max(result.total_questions, 1)) * 100)}% correct
          </div>
          <button className="ep-cta" onClick={() => navigate("/student")}>
            <ArrowLeft size={15} /> Back to dashboard
          </button>
        </div>
      )}

      {(phase === "active" || phase === "submitting") && exam && q && (
        <>
          <div className="er-topbar">
            <div className="er-topbar-left">
              <div className="er-icon-chip"><ClipboardList size={17} /></div>
              <div style={{ minWidth: 0 }}>
                <div className="er-title">{exam.title}</div>
                <div className="er-subtitle">{exam.subject} · {exam.grade}</div>
              </div>
            </div>
            <div className={`er-timer ${endMs - now < 60000 ? "urgent" : ""}`}>
              <Clock size={17} /> {formatClock(endMs - now)}
            </div>
          </div>

          <div className="er-body">
            <div className="er-main">
              <div className="er-qcard">
                <div className="er-qnum">Question {current + 1} of {questions.length}</div>
                <div className="er-qtext">{q.question_text}</div>
                <div className="er-options">
                  {[
                    ["A", q.option_a],
                    ["B", q.option_b],
                    ["C", q.option_c],
                    ["D", q.option_d],
                  ].map(([letter, text]) => (
                    <button
                      key={letter}
                      className={`er-option ${answers[q.question_id] === letter ? "selected" : ""}`}
                      onClick={() => selectOption(q.question_id, letter)}
                      disabled={phase === "submitting"}
                    >
                      <span className="er-option-letter">{letter}</span>
                      <span>{text}</span>
                    </button>
                  ))}
                </div>

                <div className="er-nav-row">
                  <button
                    className="ep-cta ghost"
                    onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                    disabled={current === 0 || phase === "submitting"}
                  >
                    <ChevronLeft size={15} /> Previous
                  </button>
                  {current < questions.length - 1 ? (
                    <button
                      className="ep-cta"
                      onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
                      disabled={phase === "submitting"}
                    >
                      Next <ChevronRight size={15} />
                    </button>
                  ) : (
                    <button
                      className="ep-cta"
                      onClick={() => setConfirmSubmit(true)}
                      disabled={phase === "submitting"}
                    >
                      {phase === "submitting" ? <Loader2 size={15} className="ep-spin-icon" /> : "Submit exam"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="er-palette">
              <div className="er-progress-label">{answeredCount} of {questions.length} answered</div>
              <div className="er-progress-track">
                <div className="er-progress-fill" style={{ width: `${(answeredCount / Math.max(questions.length, 1)) * 100}%` }} />
              </div>
              <div className="er-palette-title">Questions</div>
              <div className="er-palette-grid">
                {questions.map((qq, i) => (
                  <button
                    key={qq.question_id}
                    className={`er-palette-btn ${answers[qq.question_id] ? "answered" : ""} ${i === current ? "current" : ""}`}
                    onClick={() => setCurrent(i)}
                  >
                    {answers[qq.question_id] ? <CheckCircle2 size={13} /> : i + 1}
                  </button>
                ))}
              </div>
              <button
                className="ep-cta"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => setConfirmSubmit(true)}
                disabled={phase === "submitting"}
              >
                {phase === "submitting" ? <Loader2 size={15} className="ep-spin-icon" /> : "Submit exam"}
              </button>
            </div>
          </div>
        </>
      )}

      {confirmSubmit && (
        <div className="modal-backdrop" onClick={() => setConfirmSubmit(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Submit this exam?</h3>
            <p>
              You've answered {answeredCount} of {questions.length} question{questions.length === 1 ? "" : "s"}.
              {answeredCount < questions.length && " Unanswered questions will be marked wrong."} This can't be undone.
            </p>
            <div className="modal-actions">
              <button className="ep-cta ghost" onClick={() => setConfirmSubmit(false)}>Keep working</button>
              <button className="ep-cta danger" onClick={() => handleSubmit(false)}>Submit now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}