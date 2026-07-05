import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Sun,
  Moon,
  Save,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";
import logoIcon from "../assets/branding/exampoint-logo-icon.png";

/**
 * MCQ paper builder — add/edit every question for one exam.
 * Saving always REPLACES the whole paper (matches the spec: "teacher can
 * edit paper if necessary" — re-submitting the form is the edit flow).
 *
 * Backend endpoints used:
 *   GET /api/teacher/exams/:examId/papers -> existing questions (empty on first visit)
 *   PUT /api/teacher/exams/:examId/papers { questions: [...] } -> replaces the paper
 */

const OPTION_KEYS = ["option_a", "option_b", "option_c", "option_d"];
const OPTION_LABELS = { option_a: "A", option_b: "B", option_c: "C", option_d: "D" };

function blankQuestion() {
  return {
    _key: Math.random().toString(36).slice(2),
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
  };
}

export default function PaperBuilder() {
  const { classId, examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const examFromState = location.state?.exam;
  const clsFromState = location.state?.cls;

  const [exam, setExam] = useState(examFromState || null);
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const loadPaper = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      // If we don't have the exam's own info (e.g. page was refreshed), fall
      // back to the class's exam list to find it.
      if (!exam) {
        const { data } = await api.get(`/teacher/classes/${classId}/exams`);
        const found = data.find((e) => String(e.exam_id) === String(examId));
        if (found) setExam(found);
      }

      const { data: papers } = await api.get(`/teacher/exams/${examId}/papers`);
      if (papers.length > 0) {
        setQuestions(
          papers.map((p) => ({
            _key: String(p.question_id),
            question_text: p.question_text,
            option_a: p.option_a,
            option_b: p.option_b,
            option_c: p.option_c,
            option_d: p.option_d,
            correct_option: p.correct_option,
          }))
        );
      } else {
        setQuestions([blankQuestion()]);
      }
    } catch (err) {
      setLoadError(err.response?.data?.message || "Couldn't load this exam's paper.");
    } finally {
      setLoading(false);
    }
  }, [examId, classId, exam]);

  useEffect(() => { loadPaper(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateQuestion = (key, field, value) => {
    setQuestions((qs) => qs.map((q) => (q._key === key ? { ...q, [field]: value } : q)));
  };

  const addQuestion = () => setQuestions((qs) => [...qs, blankQuestion()]);

  const removeQuestion = (key) => {
    setQuestions((qs) => (qs.length > 1 ? qs.filter((q) => q._key !== key) : qs));
  };

  const validate = () => {
    const errs = {};
    questions.forEach((q, i) => {
      if (!q.question_text.trim()) errs[`${q._key}-question_text`] = true;
      OPTION_KEYS.forEach((k) => {
        if (!q[k].trim()) errs[`${q._key}-${k}`] = true;
      });
    });
    return errs;
  };

  const handleSave = async () => {
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setSaveError("Fill in every question and all four options before saving.");
      return;
    }

    setSaveError("");
    setSaving(true);
    try {
      await api.put(`/teacher/exams/${examId}/papers`, {
        questions: questions.map(({ _key, ...q }) => q),
      });
      navigate(`/teacher/classes/${classId}`, {
        state: { banner: { type: "success", text: "Paper saved." } },
      });
    } catch (err) {
      setSaveError(err.response?.data?.message || "Couldn't save the paper. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} paper-root`}>
      <style>{`
        .paper-root {
          --ink: #211B33; --ink-soft: #6B6480; --ink-faint: #9C96B3;
          --paper-bg: #F1EEF9; --surface: #FFFFFF; --surface-2: #F6F3FC; --border: #E7E1F5;
          --navy: #6C4FE0; --navy-2: #5B3FD1; --navy-soft: #F0EBFC;
          --green: #2E9B6B; --green-soft: #E7F6EE; --rose: #C24560; --rose-soft: #FBEAEE;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
          font-family: var(--sans); color: var(--ink); background: var(--paper-bg); min-height: 100vh;
        }
        .paper-root.dark {
          --ink: #EDEAFB; --ink-soft: #A79FC4; --ink-faint: #726A8E;
          --paper-bg: #100C1B; --surface: #1B1630; --surface-2: #241D3D; --border: #34294F;
          --navy: #9B84F5; --navy-2: #B09EF8; --navy-soft: #241D3D;
          --green: #6FD9A6; --green-soft: #17301F; --rose: #E38AA0; --rose-soft: #341A22;
        }
        .paper-root * { box-sizing: border-box; }
        .paper-root a { color: inherit; text-decoration: none; }
        .paper-root button { font-family: inherit; cursor: pointer; }
        .paper-root :focus-visible { outline: 2px solid var(--navy); outline-offset: 2px; }

        .pb-topbar {
          position: sticky; top: 0; z-index: 20; background: var(--surface); border-bottom: 1px solid var(--border);
          display: flex; align-items: center; justify-content: space-between; padding: 16px 32px; gap: 16px; flex-wrap: wrap;
        }
        .pb-breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ink-faint); margin-bottom: 3px; }
        .pb-breadcrumb a:hover { color: var(--navy); }
        .pb-title { font-family: var(--serif); font-size: 19px; font-weight: 600; }
        .pb-sub { font-size: 12px; color: var(--ink-soft); }

        .ep-cta { background: var(--navy); color: #fff; padding: 9px 16px; border-radius: 8px; font-size: 13.5px; font-weight: 600; border: 1px solid var(--navy); display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .ep-cta:hover { background: var(--navy-2); }
        .ep-cta.ghost { background: var(--surface); color: var(--ink); border: 1px solid var(--border); }
        .ep-cta.ghost:hover { border-color: var(--navy); color: var(--navy); }
        .ep-cta.sm { padding: 6px 12px; font-size: 12.5px; border-radius: 7px; }
        .ep-cta:disabled { opacity: 0.55; cursor: not-allowed; }
        .ep-theme-btn { width: 36px; height: 36px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); display: flex; align-items: center; justify-content: center; color: var(--ink-soft); flex-shrink: 0; }
        .ep-theme-btn:hover { color: var(--navy); border-color: var(--navy); }

        .pb-content { max-width: 760px; margin: 0 auto; padding: 28px 24px 100px; }
        .pb-error-banner { display: flex; align-items: center; gap: 10px; background: var(--rose-soft); color: var(--rose); padding: 12px 14px; border-radius: 10px; font-size: 13.5px; margin-bottom: 20px; }

        .q-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px 22px; margin-bottom: 18px; box-shadow: 0 1px 2px rgba(20,10,60,0.04), 0 8px 20px -14px rgba(20,10,60,0.10); }
        .q-card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
        .q-card-head-left { display: flex; align-items: center; gap: 8px; color: var(--ink-faint); font-size: 12.5px; font-weight: 600; }
        .q-num { width: 24px; height: 24px; border-radius: 7px; background: var(--navy-soft); color: var(--navy); display: flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: 11.5px; font-weight: 700; }
        .q-remove { border: none; background: none; color: var(--ink-faint); cursor: pointer; display: flex; padding: 4px; border-radius: 6px; }
        .q-remove:hover { color: var(--rose); background: var(--rose-soft); }

        .ep-textarea, .ep-input {
          background: var(--paper-bg); border: 1px solid var(--border); color: var(--ink);
          padding: 10px 12px; border-radius: 8px; font-size: 14px; width: 100%; font-family: inherit; resize: vertical;
        }
        .paper-root.dark .ep-textarea, .paper-root.dark .ep-input { background: var(--surface-2); }
        .ep-textarea:focus, .ep-input:focus { border-color: var(--navy); }
        .ep-input.error, .ep-textarea.error { border-color: var(--rose); }

        .option-row { display: flex; align-items: center; gap: 10px; margin-bottom: 9px; }
        .option-radio { flex-shrink: 0; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 700; font-family: var(--mono); cursor: pointer; border: 1px solid var(--border); color: var(--ink-soft); background: var(--surface); }
        .option-radio.selected { background: var(--green); color: #fff; border-color: var(--green); }
        .option-row input { flex: 1; }

        .pb-footer-actions { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; }

        .empty-state { padding: 60px 20px; text-align: center; color: var(--ink-faint); font-size: 13.8px; }
        .ep-spinner { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--navy); animation: ep-spin 0.7s linear infinite; margin: 0 auto 10px; }
        @keyframes ep-spin { to { transform: rotate(360deg); } }

        @media (max-width: 700px) {
          .pb-topbar { padding: 14px 18px; }
          .pb-content { padding: 22px 14px 90px; }
        }
      `}</style>

      <div className="pb-topbar">
        <div>
          <div className="pb-breadcrumb">
            <Link to="/teacher">Teacher</Link> <ChevronRight size={11} />
            <Link to={`/teacher/classes/${classId}`}>{clsFromState?.class_name || clsFromState?.subject || "Class"}</Link>
            <ChevronRight size={11} /> Paper
          </div>
          <div className="pb-title">{exam?.title || "Exam paper"}</div>
          <div className="pb-sub">{questions.length} question{questions.length === 1 ? "" : "s"}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="ep-cta ghost sm" onClick={() => navigate(`/teacher/classes/${classId}`)}>
            <ChevronLeft size={14} /> Back to class
          </button>
          <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      <div className="pb-content">
        {loadError && (
          <div className="pb-error-banner">
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{loadError}</span>
          </div>
        )}

        {loading ? (
          <div className="empty-state"><div className="ep-spinner" />Loading paper…</div>
        ) : (
          <>
            {saveError && (
              <div className="pb-error-banner">
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{saveError}</span>
              </div>
            )}

            {questions.map((q, i) => (
              <div className="q-card" key={q._key}>
                <div className="q-card-head">
                  <div className="q-card-head-left">
                    <span className="q-num">{i + 1}</span> Question {i + 1}
                  </div>
                  {questions.length > 1 && (
                    <button className="q-remove" onClick={() => removeQuestion(q._key)} aria-label="Remove question">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                <div style={{ marginBottom: 14 }}>
                  <textarea
                    className={`ep-textarea ${fieldErrors[`${q._key}-question_text`] ? "error" : ""}`}
                    rows={2}
                    placeholder="Type the question…"
                    value={q.question_text}
                    onChange={(e) => updateQuestion(q._key, "question_text", e.target.value)}
                  />
                </div>

                {OPTION_KEYS.map((key) => (
                  <div className="option-row" key={key}>
                    <button
                      type="button"
                      className={`option-radio ${q.correct_option === OPTION_LABELS[key] ? "selected" : ""}`}
                      onClick={() => updateQuestion(q._key, "correct_option", OPTION_LABELS[key])}
                      title={`Mark ${OPTION_LABELS[key]} as the correct answer`}
                    >
                      {OPTION_LABELS[key]}
                    </button>
                    <input
                      className={`ep-input ${fieldErrors[`${q._key}-${key}`] ? "error" : ""}`}
                      placeholder={`Option ${OPTION_LABELS[key]}`}
                      value={q[key]}
                      onChange={(e) => updateQuestion(q._key, key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            ))}

            <button className="ep-cta ghost" onClick={addQuestion} style={{ width: "100%", justifyContent: "center", marginBottom: 24 }}>
              <Plus size={15} /> Add question
            </button>

            <div className="pb-footer-actions">
              <button className="ep-cta ghost sm" onClick={() => navigate(`/teacher/classes/${classId}`)}>
                Cancel
              </button>
              <button className="ep-cta" onClick={handleSave} disabled={saving}>
                <Save size={15} /> {saving ? "Saving…" : "Save paper"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
