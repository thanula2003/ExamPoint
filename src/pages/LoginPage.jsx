import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  GraduationCap,
  Award,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sun,
  Moon,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import api from "../api/axios";
import { useTheme } from "../context/ThemeContext";
import logoFull from "../assets/branding/exampoint-logo-full.png";

const ROLES = [
  { key: "admin", label: "Admin", icon: ShieldCheck },
  { key: "teacher", label: "Teacher", icon: GraduationCap },
  { key: "student", label: "Student", icon: Award },
];

const FEATURES = [
  "Admin verifies every account before it goes live",
  "Teachers build, schedule and grade exams",
  "Students sit exams on a live, synced countdown",
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post(`/${role}/login`, { email: email.trim(), password });

      localStorage.setItem("ep_token", data.token);
      localStorage.setItem("ep_role", role);
      localStorage.setItem("ep_user", JSON.stringify(data[role] ?? data.user ?? {}));

      navigate(`/${role}`);
    } catch (err) {
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message;
      if (status === 403) {
        setError(serverMsg || "Your account is not approved yet. Please wait for admin approval.");
      } else if (status === 401 || status === 404) {
        setError(serverMsg || "Incorrect email or password.");
      } else {
        setError("Something went wrong. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"} login-root`}>
      <style>{`
        .login-root {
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
          --rose: #C24560;
          --rose-soft: #FBEAEE;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
        }
        .login-root.dark {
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
          --rose: #E38AA0;
          --rose-soft: #341A22;
        }

        .login-root * { box-sizing: border-box; }
        .login-root { font-family: var(--sans); color: var(--ink); background: var(--surface-2); }
        .login-root a { color: inherit; text-decoration: none; }
        .login-root button { font-family: inherit; cursor: pointer; }
        .login-root :focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }

        .login-root {
          min-height: 100vh; display: flex; flex-direction: column; align-items: center;
          padding: 28px 20px 40px;
        }

        .login-topnav {
          width: 100%; max-width: 980px; display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 28px;
        }
        .login-topnav-logo { height: 34px; width: auto; object-fit: contain; }
        .login-topnav-back {
          display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; color: var(--ink-soft);
        }
        .login-topnav-back:hover { color: var(--ink); }
        .login-topnav-actions { display: flex; align-items: center; gap: 12px; }

        .ep-theme-btn {
          width: 38px; height: 38px; border-radius: 999px;
          border: 1px solid var(--border); background: var(--surface);
          display: flex; align-items: center; justify-content: center;
          color: var(--ink-soft);
        }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }

        .login-shell {
          width: 100%; max-width: 980px; margin: auto;
          display: grid; grid-template-columns: 1fr 1fr;
          background: var(--surface); border: 1px solid var(--border); border-radius: 22px;
          overflow: hidden; box-shadow: 0 30px 70px -30px rgba(33, 27, 51, 0.22);
        }
        .login-root.dark .login-shell { box-shadow: 0 30px 70px -30px rgba(0, 0, 0, 0.6); }

        .login-brand {
          background: linear-gradient(160deg, var(--navy) 0%, var(--navy-2) 100%);
          color: #fff; position: relative; overflow: hidden;
          display: flex; flex-direction: column; justify-content: space-between;
          padding: 38px 38px;
        }
        .login-root.dark .login-brand { background: linear-gradient(160deg, #1E1738 0%, #2A2148 100%); }
        .login-brand::before {
          content: ""; position: absolute; inset: 0;
          background-image:
            radial-gradient(circle at 15% 12%, rgba(255,255,255,0.16), transparent 45%),
            radial-gradient(circle at 88% 90%, rgba(255,255,255,0.12), transparent 45%);
        }
        .login-brand-logo-plaque {
          position: relative; z-index: 1; display: inline-flex; align-self: flex-start;
          background: #fff; border-radius: 12px; padding: 10px 16px;
          box-shadow: 0 10px 24px -10px rgba(0,0,0,0.35);
        }
        .login-brand-logo-plaque img { height: 34px; width: auto; object-fit: contain; display: block; }

        .login-brand-mid { position: relative; z-index: 1; margin: 34px 0; }
        .login-brand-mid h2 { font-family: var(--serif); font-size: clamp(24px, 2.6vw, 30px); line-height: 1.22; font-weight: 600; margin-bottom: 22px; color: #fff; }
        .login-feature-list { display: flex; flex-direction: column; gap: 13px; }
        .login-feature-row { display: flex; align-items: flex-start; gap: 10px; font-size: 13.8px; line-height: 1.5; color: rgba(255,255,255,0.88); }
        .login-feature-row svg { flex-shrink: 0; margin-top: 1px; color: #fff; }

        .login-brand-quote {
          position: relative; z-index: 1; font-size: 12.5px; color: rgba(255,255,255,0.65);
          border-top: 1px solid rgba(255,255,255,0.18); padding-top: 18px;
        }

        .login-formside { padding: 44px 42px; display: flex; flex-direction: column; justify-content: center; }
        .login-heading { font-family: var(--serif); font-size: 25px; font-weight: 600; margin-bottom: 6px; color: var(--ink); }
        .login-sub { color: var(--ink-soft); font-size: 13.8px; margin-bottom: 24px; }

        .role-tabs { display: flex; gap: 6px; background: var(--surface-2); padding: 4px; border-radius: 10px; margin-bottom: 24px; }
        .role-tab {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
          padding: 9px 8px; border-radius: 7px; border: none; background: transparent;
          color: var(--ink-soft); font-size: 13px; font-weight: 600;
          transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
        }
        .role-tab.active { background: var(--surface); color: var(--navy); box-shadow: 0 3px 10px -4px rgba(0,0,0,0.18); }

        .login-error {
          display: flex; align-items: flex-start; gap: 8px; background: var(--rose-soft); color: var(--rose);
          padding: 11px 13px; border-radius: 9px; font-size: 13px; margin-bottom: 18px; line-height: 1.45;
        }

        .ep-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
        .ep-label { font-size: 13px; font-weight: 600; color: var(--ink-soft); }
        .ep-input-wrap { position: relative; }
        .ep-input {
          background: var(--surface); border: 1px solid var(--border); color: var(--ink);
          padding: 12px 14px; border-radius: 9px; font-size: 14.5px; width: 100%;
          transition: border-color 0.15s ease;
        }
        .ep-input:focus { border-color: var(--navy); }
        .ep-input-icon-btn {
          position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
          background: none; border: none; color: var(--ink-soft); display: flex;
        }
        .login-input-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--ink-soft); pointer-events: none; }

        .ep-cta {
          background: var(--navy); color: #fff;
          padding: 13px 24px; border-radius: 9px; font-size: 15.5px; font-weight: 600;
          border: 1px solid var(--navy);
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          transition: transform 0.15s ease, background 0.15s ease, opacity 0.15s ease;
        }
        .ep-cta:hover { transform: translateY(-1px); background: var(--navy-2); }
        .ep-cta:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .login-submit { width: 100%; margin-top: 6px; }
        .ep-spin-icon { animation: ep-spin 0.8s linear infinite; }
        @keyframes ep-spin { to { transform: rotate(360deg); } }
        .login-footline { margin-top: 20px; text-align: center; font-size: 13.5px; color: var(--ink-soft); }
        .login-footline a { color: var(--navy); font-weight: 600; }

        @media (max-width: 860px) {
          .login-shell { grid-template-columns: 1fr; max-width: 440px; }
          .login-brand { display: none; }
          .login-formside { padding: 38px 28px; }
        }
      `}</style>

      <div className="login-topnav">
        <Link to="/">
          <img src={logoFull} alt="ExamPoint" className="login-topnav-logo" />
        </Link>
        <div className="login-topnav-actions">
          <Link to="/" className="login-topnav-back">
            <ArrowLeft size={14} /> Back to home
          </Link>
          <button className="ep-theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      <div className="login-shell">
        <div className="login-brand">
          <div className="login-brand-logo-plaque">
            <img src={logoFull} alt="ExamPoint" />
          </div>

          <div className="login-brand-mid">
            <h2>One login, three roles, zero confusion.</h2>
            <div className="login-feature-list">
              {FEATURES.map((f) => (
                <div className="login-feature-row" key={f}>
                  <CheckCircle2 size={16} />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="login-brand-quote">
            Built for admins, teachers and students who'd rather trust the process than chase it.
          </div>
        </div>

        <div className="login-formside">
          <div className="login-heading">Welcome back</div>
          <div className="login-sub">Choose your role and sign in to continue.</div>

          <div className="role-tabs" role="tablist" aria-label="Login as">
            {ROLES.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={role === key}
                className={`role-tab ${role === key ? "active" : ""}`}
                onClick={() => { setRole(key); setError(""); }}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="login-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="ep-field">
              <label className="ep-label" htmlFor="ep-email">Email</label>
              <div className="ep-input-wrap">
                <Mail size={16} className="login-input-icon" />
                <input
                  id="ep-email"
                  type="email"
                  className="ep-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  style={{ paddingLeft: 40 }}
                />
              </div>
            </div>

            <div className="ep-field">
              <label className="ep-label" htmlFor="ep-password">Password</label>
              <div className="ep-input-wrap">
                <Lock size={16} className="login-input-icon" />
                <input
                  id="ep-password"
                  type={showPassword ? "text" : "password"}
                  className="ep-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{ paddingLeft: 40, paddingRight: 40 }}
                />
                <button
                  type="button"
                  className="ep-input-icon-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="ep-cta login-submit" disabled={loading}>
              {loading ? <Loader2 size={16} className="ep-spin-icon" /> : <>Sign in <ArrowRight size={16} /></>}
            </button>
          </form>

          {role !== "admin" && (
            <div className="login-footline">
              New {role}? <Link to={`/register/${role}`}>Create an account</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}