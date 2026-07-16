import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Hash,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Sun,
  Moon,
  CheckCircle2,
  Award,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";
import logoFull from "../assets/branding/exampoint-logo-full.png";

/**
 * Student self-registration.
 * POST /api/student/register { name, email, phone, registration_number, password }
 * -> 201 { message, student_id }   (account is created with status "pending")
 * -> 409 if the email OR registration number is already registered
 * -> 400 on validation errors (all handled server-side too, not just here)
 *
 * No token is issued here — the student can't log in until an admin
 * approves the account from the admin dashboard.
 */

const FEATURES = [
  "Enroll in classes once approved, pay securely via PayHere",
  "Get a live countdown before every exam starts",
  "Marks land in your inbox the moment time's up",
];

export default function RegisterStudentPage() {
  const { isDark, toggleTheme } = useTheme();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !regNumber.trim() || !password) {
      return "Please fill in every field.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Enter a valid email address.";
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(phone.trim())) {
      return "Enter a valid phone number.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters.";
    }
    if (password !== confirmPassword) {
      return "Passwords don't match.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);
    try {
      await api.post("/student/register", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        registration_number: regNumber.trim(),
        password,
      });
      setSubmitted(true);
    } catch (err) {
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message;
      if (status === 409) {
        setError(serverMsg || "An account with these details already exists.");
      } else if (status === 400) {
        setError(serverMsg || "Please check your details and try again.");
      } else {
        setError("Something went wrong. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} reg-root`}>
      <style>{`
        .reg-root {
          --ink: #211B33;
          --ink-soft: #6B6480;
          --paper: #FFFFFF;
          --surface: #FFFFFF;
          --surface-2: #F6F3FC;
          --border: #E7E1F5;
          --navy: #6C4FE0;
          --navy-2: #5B3FD1;
          --gold: #6C4FE0;
          --green: #2E9B6B;
          --green-soft: #E7F6EE;
          --rose: #C24560;
          --rose-soft: #FBEAEE;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
        }
        .reg-root.dark {
          --ink: #EDEAFB;
          --ink-soft: #A79FC4;
          --paper: #14101F;
          --surface: #1B1630;
          --surface-2: #241D3D;
          --border: #34294F;
          --navy: #9B84F5;
          --navy-2: #B09EF8;
          --gold: #B09EF8;
          --green: #6FD9A6;
          --green-soft: #17301F;
          --rose: #E38AA0;
          --rose-soft: #341A22;
        }

        .reg-root * { box-sizing: border-box; }
        .reg-root { font-family: var(--sans); color: var(--ink); background: var(--surface-2); min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 28px 20px 40px; }
        .reg-root a { color: inherit; text-decoration: none; }
        .reg-root button { font-family: inherit; cursor: pointer; }
        .reg-root :focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }

        .reg-topnav { width: 100%; max-width: 980px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
        .reg-topnav-logo { height: 34px; width: auto; object-fit: contain; }
        .reg-topnav-back { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; color: var(--ink-soft); }
        .reg-topnav-back:hover { color: var(--ink); }
        .reg-topnav-actions { display: flex; align-items: center; gap: 12px; }
        .ep-theme-btn {
          width: 38px; height: 38px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface);
          display: flex; align-items: center; justify-content: center; color: var(--ink-soft);
        }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }

        .reg-shell {
          width: 100%; max-width: 980px; margin: auto; display: grid; grid-template-columns: 1fr 1fr;
          background: var(--surface); border: 1px solid var(--border); border-radius: 22px;
          overflow: hidden; box-shadow: 0 30px 70px -30px rgba(33, 27, 51, 0.22);
        }
        .reg-root.dark .reg-shell { box-shadow: 0 30px 70px -30px rgba(0,0,0,0.6); }

        .reg-brand {
          background: linear-gradient(160deg, var(--navy) 0%, var(--navy-2) 100%);
          color: #fff; position: relative; overflow: hidden;
          display: flex; flex-direction: column; justify-content: space-between; padding: 38px;
        }
        .reg-root.dark .reg-brand { background: linear-gradient(160deg, #1E1738 0%, #2A2148 100%); }
        .reg-brand::before {
          content: ""; position: absolute; inset: 0;
          background-image:
            radial-gradient(circle at 15% 12%, rgba(255,255,255,0.16), transparent 45%),
            radial-gradient(circle at 88% 90%, rgba(255,255,255,0.12), transparent 45%);
        }
        .reg-brand-logo-plaque {
          position: relative; z-index: 1; display: inline-flex; align-self: flex-start;
          background: #fff; border-radius: 12px; padding: 10px 16px; box-shadow: 0 10px 24px -10px rgba(0,0,0,0.35);
        }
        .reg-brand-logo-plaque img { height: 34px; width: auto; object-fit: contain; display: block; }
        .reg-brand-mid { position: relative; z-index: 1; margin: 34px 0; }
        .reg-brand-mid h2 { font-family: var(--serif); font-size: clamp(24px, 2.6vw, 30px); line-height: 1.22; font-weight: 600; margin-bottom: 22px; color: #fff; }
        .reg-feature-list { display: flex; flex-direction: column; gap: 13px; }
        .reg-feature-row { display: flex; align-items: flex-start; gap: 10px; font-size: 13.8px; line-height: 1.5; color: rgba(255,255,255,0.88); }
        .reg-feature-row svg { flex-shrink: 0; margin-top: 1px; color: #fff; }
        .reg-brand-quote { position: relative; z-index: 1; font-size: 12.5px; color: rgba(255,255,255,0.65); border-top: 1px solid rgba(255,255,255,0.18); padding-top: 18px; }

        .reg-formside { padding: 44px 42px; display: flex; flex-direction: column; justify-content: center; }
        .reg-heading { font-family: var(--serif); font-size: 24px; font-weight: 600; margin-bottom: 6px; display: flex; align-items: center; gap: 10px; }
        .reg-sub { color: var(--ink-soft); font-size: 13.5px; margin-bottom: 22px; }

        .reg-error {
          display: flex; align-items: flex-start; gap: 8px; background: var(--rose-soft); color: var(--rose);
          padding: 11px 13px; border-radius: 9px; font-size: 13px; margin-bottom: 16px; line-height: 1.45;
        }

        .ep-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 15px; }
        .ep-label { font-size: 12.8px; font-weight: 600; color: var(--ink-soft); }
        .ep-input-wrap { position: relative; }
        .ep-input {
          background: var(--surface); border: 1px solid var(--border); color: var(--ink);
          padding: 11px 13px; border-radius: 9px; font-size: 14px; width: 100%; transition: border-color 0.15s ease;
        }
        .ep-input:focus { border-color: var(--navy); }
        .ep-input-icon-btn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--ink-soft); display: flex; }
        .reg-input-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--ink-soft); pointer-events: none; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

        .ep-cta {
          background: var(--navy); color: #fff; padding: 12px 22px; border-radius: 9px; font-size: 15px; font-weight: 600;
          border: 1px solid var(--navy); display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          transition: transform 0.15s ease, background 0.15s ease, opacity 0.15s ease;
        }
        .ep-cta:hover { transform: translateY(-1px); background: var(--navy-2); }
        .ep-cta:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .reg-submit { width: 100%; margin-top: 4px; }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }
        @keyframes ep-spin { to { transform: rotate(360deg); } }

        .reg-footline { margin-top: 18px; text-align: center; font-size: 13.3px; color: var(--ink-soft); }
        .reg-footline a { color: var(--navy); font-weight: 600; }

        .reg-success { padding: 44px 42px; display: flex; flex-direction: column; align-items: center; text-align: center; justify-content: center; }
        .reg-success-icon {
          width: 56px; height: 56px; border-radius: 50%; background: var(--green-soft); color: var(--green);
          display: flex; align-items: center; justify-content: center; margin-bottom: 18px;
        }
        .reg-success h2 { font-family: var(--serif); font-size: 22px; margin-bottom: 10px; }
        .reg-success p { color: var(--ink-soft); font-size: 14px; line-height: 1.6; margin-bottom: 24px; max-width: 340px; }

        @media (max-width: 860px) {
          .reg-shell { grid-template-columns: 1fr; max-width: 460px; }
          .reg-brand { display: none; }
          .reg-formside, .reg-success { padding: 36px 26px; }
          .field-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="reg-topnav">
        <Link to="/"><img src={logoFull} alt="ExamPoint" className="reg-topnav-logo" /></Link>
        <div className="reg-topnav-actions">
          <Link to="/" className="reg-topnav-back"><ArrowLeft size={14} /> Back to home</Link>
          <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      <div className="reg-shell">
        <div className="reg-brand">
          <div className="reg-brand-logo-plaque"><img src={logoFull} alt="ExamPoint" /></div>
          <div className="reg-brand-mid">
            <h2>Enroll, sit exams, get results — all in one place.</h2>
            <div className="reg-feature-list">
              {FEATURES.map((f) => (
                <div className="reg-feature-row" key={f}>
                  <CheckCircle2 size={16} />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="reg-brand-quote">
            An admin reviews every new student account before it goes live — usually within a day.
          </div>
        </div>

        {submitted ? (
          <div className="reg-success">
            <div className="reg-success-icon"><CheckCircle2 size={28} /></div>
            <h2>Registration submitted</h2>
            <p>
              Your account is pending admin approval. You'll be able to log in as a student
              once it's approved — no need to register again.
            </p>
            <Link to="/login" className="ep-cta">Go to login <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="reg-formside">
            <div className="reg-heading"><Award size={20} /> Student registration</div>
            <div className="reg-sub">Create your account — an admin will review it before you can log in.</div>

            {error && (
              <div className="reg-error">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="ep-field">
                <label className="ep-label" htmlFor="rs-name">Full name</label>
                <div className="ep-input-wrap">
                  <User size={15} className="reg-input-icon" />
                  <input
                    id="rs-name" className="ep-input" placeholder="Your full name"
                    value={name} onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: 38 }} autoComplete="name"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="ep-field">
                  <label className="ep-label" htmlFor="rs-email">Email</label>
                  <div className="ep-input-wrap">
                    <Mail size={15} className="reg-input-icon" />
                    <input
                      id="rs-email" type="email" className="ep-input" placeholder="you@example.com"
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      style={{ paddingLeft: 38 }} autoComplete="username"
                    />
                  </div>
                </div>

                <div className="ep-field">
                  <label className="ep-label" htmlFor="rs-phone">Phone number</label>
                  <div className="ep-input-wrap">
                    <Phone size={15} className="reg-input-icon" />
                    <input
                      id="rs-phone" type="tel" className="ep-input" placeholder="07XXXXXXXX"
                      value={phone} onChange={(e) => setPhone(e.target.value)}
                      style={{ paddingLeft: 38 }} autoComplete="tel"
                    />
                  </div>
                </div>
              </div>

              <div className="ep-field">
                <label className="ep-label" htmlFor="rs-reg">Student registration number</label>
                <div className="ep-input-wrap">
                  <Hash size={15} className="reg-input-icon" />
                  <input
                    id="rs-reg" className="ep-input" placeholder="Student number institute has provided"
                    value={regNumber} onChange={(e) => setRegNumber(e.target.value)}
                    style={{ paddingLeft: 38 }}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="ep-field">
                  <label className="ep-label" htmlFor="rs-password">Password</label>
                  <div className="ep-input-wrap">
                    <Lock size={15} className="reg-input-icon" />
                    <input
                      id="rs-password" type={showPassword ? "text" : "password"} className="ep-input"
                      placeholder="At least 6 characters" value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingLeft: 38, paddingRight: 36 }} autoComplete="new-password"
                    />
                    <button
                      type="button" className="ep-input-icon-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="ep-field">
                  <label className="ep-label" htmlFor="rs-confirm">Re-type password</label>
                  <div className="ep-input-wrap">
                    <Lock size={15} className="reg-input-icon" />
                    <input
                      id="rs-confirm" type={showPassword ? "text" : "password"} className="ep-input"
                      placeholder="Repeat password" value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={{ paddingLeft: 38 }} autoComplete="new-password"
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="ep-cta reg-submit" disabled={loading}>
                {loading ? <Loader2 size={16} className="ep-spin-icon" /> : <>Create account <ArrowRight size={16} /></>}
              </button>
            </form>

            <div className="reg-footline">
              Already approved? <Link to="/login">Sign in</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
