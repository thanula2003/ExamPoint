import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  GraduationCap,
  Users,
  Clock,
  CheckCircle2,
  Sun,
  Moon,
  ArrowRight,
  FileCheck2,
  Award,
  ClipboardList,
} from "lucide-react";
import logoIcon from "../assets/branding/exampoint-logo-icon.png";
import logoFull from "../assets/branding/exampoint-logo-full.png";
import { useTheme } from "../context/ThemeContext";

/**
 * ExamPoint — landing page
 * Drop this component into your Vite app (src/pages/LandingPage.jsx or similar).
 * Self-contained: styles are scoped via an internal <style> block and CSS variables,
 * so it works with or without Tailwind already configured in your project.
 */

export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme();

  // ---- signature element: live exam countdown ----
  const targetRef = useRef(new Date(Date.now() + (2 * 3600 + 14 * 60 + 33) * 1000));
  const [remaining, setRemaining] = useState(() => targetRef.current - Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining(targetRef.current - Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const clamp = (n) => Math.max(0, n);
  const totalSec = Math.floor(clamp(remaining) / 1000);
  const hh = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");

  return (
    <div className={`ep-root ${isDark ? "dark" : "light"}`}>
      <style>{`
        .ep-root {
          --ink: #211B33;
          --ink-soft: #6B6480;
          --paper: #FFFFFF;
          --surface: #FFFFFF;
          --surface-2: #F6F3FC;
          --border: #E7E1F5;
          --navy: #6C4FE0;
          --navy-2: #5B3FD1;
          --gold: #6C4FE0;
          --gold-soft: #F0EBFC;
          --green: #2E9B6B;
          --green-soft: #E7F6EE;
          --rose: #C24560;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --serif: 'Fraunces', 'Times New Roman', serif;
          --sans: 'IBM Plex Sans', 'Inter', system-ui, sans-serif;
          background: var(--paper);
          color: var(--ink);
          font-family: var(--sans);
          min-height: 100%;
          transition: background 0.3s ease, color 0.3s ease;
        }
        .ep-root.dark {
          --ink: #EDEAFB;
          --ink-soft: #A79FC4;
          --paper: #14101F;
          --surface: #1B1630;
          --surface-2: #241D3D;
          --border: #34294F;
          --navy: #9B84F5;
          --navy-2: #B09EF8;
          --gold: #B09EF8;
          --gold-soft: #2A2148;
          --green: #6FD9A6;
          --green-soft: #17301F;
          --rose: #E38AA0;
        }
        .ep-root * { box-sizing: border-box; }
        .ep-container { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
        .ep-root a { color: inherit; text-decoration: none; }
        .ep-root button { font-family: inherit; cursor: pointer; }
        .ep-root :focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 3px;
        }

        /* ---------- NAV ---------- */
        .ep-nav {
          position: sticky; top: 0; z-index: 40;
          background: color-mix(in srgb, var(--paper) 88%, transparent);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border);
        }
        .ep-nav-inner {
          display: flex; align-items: center; justify-content: space-between;
          height: 72px;
        }
        .ep-brand { display: flex; align-items: center; gap: 10px; font-family: var(--serif); font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
        .ep-brand-mark {
          width: 32px; height: 32px; object-fit: contain;
        }
        .ep-navlinks { display: flex; gap: 32px; font-size: 14.5px; color: var(--ink-soft); }
        .ep-navlinks a:hover { color: var(--ink); }
        .ep-nav-right { display: flex; align-items: center; gap: 14px; }
        .ep-theme-btn {
          width: 38px; height: 38px; border-radius: 999px;
          border: 1px solid var(--border); background: var(--surface);
          display: flex; align-items: center; justify-content: center;
          color: var(--ink-soft);
        }
        .ep-theme-btn:hover { color: var(--gold); border-color: var(--gold); }
        .ep-signin { font-size: 14.5px; color: var(--ink-soft); padding: 8px 4px; }
        .ep-signin:hover { color: var(--ink); }
        .ep-cta {
          background: var(--navy); color: #fff;
          padding: 10px 18px; border-radius: 8px; font-size: 14.5px; font-weight: 600;
          border: 1px solid var(--navy);
          display: inline-flex; align-items: center; gap: 6px;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .ep-cta:hover { transform: translateY(-1px); background: var(--navy-2); }
        .ep-cta.ghost {
          background: transparent; color: var(--ink); border: 1px solid var(--border);
        }
        .ep-cta.ghost:hover { border-color: var(--navy); background: var(--surface-2); }
        @media (max-width: 860px) { .ep-navlinks { display: none; } }

        /* ---------- HERO ---------- */
        .ep-hero {
          padding: 88px 0 96px;
          display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 56px; align-items: center;
        }
        .ep-eyebrow {
          font-family: var(--mono); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--gold); display: flex; align-items: center; gap: 8px; margin-bottom: 20px;
        }
        .ep-eyebrow-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); }
        @media (prefers-reduced-motion: no-preference) {
          .ep-eyebrow-dot { animation: ep-pulse 1.8s ease-in-out infinite; }
        }
        @keyframes ep-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
        .ep-h1 {
          font-family: var(--serif); font-size: clamp(38px, 4.6vw, 58px); line-height: 1.05;
          font-weight: 600; letter-spacing: -0.015em; margin: 0 0 22px;
        }
        .ep-h1 em { font-style: normal; color: var(--gold); }
        .ep-sub { font-size: 17px; line-height: 1.65; color: var(--ink-soft); max-width: 480px; margin-bottom: 32px; }
        .ep-hero-actions { display: flex; gap: 14px; margin-bottom: 34px; flex-wrap: wrap; }
        .ep-cta.lg { padding: 13px 24px; font-size: 15.5px; border-radius: 9px; }
        .ep-trustrow { display: flex; gap: 26px; color: var(--ink-soft); font-size: 13.5px; flex-wrap: wrap; }
        .ep-trustrow span { display: flex; align-items: center; gap: 7px; }
        .ep-trustrow svg { color: var(--green); }

        /* ---------- HERO MOCKUP (signature element) ---------- */
        .ep-mock-wrap { position: relative; }
        .ep-mock {
          background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
          padding: 26px; box-shadow: 0 20px 60px -20px rgba(16, 24, 38, 0.25);
          position: relative;
        }
        .dark .ep-mock { box-shadow: 0 20px 60px -20px rgba(0,0,0,0.6); }
        .ep-mock-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 22px; }
        .ep-mock-label { font-family: var(--mono); font-size: 11px; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
        .ep-mock-title { font-family: var(--serif); font-size: 20px; font-weight: 600; }
        .ep-mock-status {
          font-family: var(--mono); font-size: 11px; padding: 4px 9px; border-radius: 999px;
          background: var(--green-soft); color: var(--green); display: flex; align-items: center; gap: 5px; white-space: nowrap;
        }
        .ep-countdown {
          background: var(--navy); border-radius: 12px; padding: 20px 18px;
          display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;
        }
        .ep-countdown-label { color: #E4DDF9; font-size: 12px; font-family: var(--mono); }
        .ep-countdown-time {
          font-family: var(--mono); font-size: 26px; font-weight: 600; color: #fff; letter-spacing: 0.02em;
        }
        .ep-countdown-time .sep { color: var(--gold); margin: 0 2px; }
        .ep-mock-rows { display: flex; flex-direction: column; gap: 10px; }
        .ep-mock-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 11px 13px; border-radius: 9px; background: var(--surface-2); font-size: 13.5px;
        }
        .ep-mock-row-left { display: flex; align-items: center; gap: 10px; color: var(--ink-soft); }
        .ep-mock-row-left svg { width: 15px; height: 15px; }
        .ep-mock-row b { color: var(--ink); font-weight: 600; }
        .ep-seal {
          position: absolute; top: -16px; right: -16px;
          width: 72px; height: 72px; border-radius: 50%;
          background: var(--surface); color: var(--gold);
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          font-family: var(--mono); font-size: 9.5px; font-weight: 700; letter-spacing: 0.05em;
          border: 1px solid var(--border);
          box-shadow: 0 12px 28px -10px rgba(108, 79, 224, 0.35);
        }
        .ep-seal svg { margin-bottom: 2px; }
        @media (max-width: 860px) {
          .ep-hero { grid-template-columns: 1fr; padding: 56px 0 64px; }
          .ep-sub { max-width: 100%; }
        }

        /* ---------- ROLES ---------- */
        .ep-section { padding: 84px 0; }
        .ep-section-head { max-width: 620px; margin-bottom: 48px; }
        .ep-kicker {
          font-family: var(--mono); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase;
          color: var(--gold); margin-bottom: 12px;
        }
        .ep-h2 { font-family: var(--serif); font-size: clamp(28px, 3vw, 36px); font-weight: 600; letter-spacing: -0.01em; margin: 0 0 12px; }
        .ep-p { color: var(--ink-soft); font-size: 15.5px; line-height: 1.6; }
        .ep-roles-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .ep-role-card {
          background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 28px;
          display: flex; flex-direction: column; gap: 16px;
          transition: border-color 0.2s ease, transform 0.2s ease;
        }
        .ep-role-card:hover { border-color: var(--gold); transform: translateY(-3px); }
        .ep-role-icon {
          width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
        }
        .ep-role-card.admin .ep-role-icon { background: var(--navy); color: #E4DDF9; }
        .dark .ep-role-card.admin .ep-role-icon { background: var(--surface-2); color: var(--navy); }
        .ep-role-card.teacher .ep-role-icon { background: var(--gold-soft); color: var(--gold); }
        .ep-role-card.student .ep-role-icon { background: var(--green-soft); color: var(--green); }
        .ep-role-title { font-family: var(--serif); font-size: 19px; font-weight: 600; margin-bottom: 2px; }
        .ep-role-tag { font-family: var(--mono); font-size: 11px; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.06em; }
        .ep-role-list { list-style: none; padding: 0; margin: 4px 0 0; display: flex; flex-direction: column; gap: 8px; }
        .ep-role-list li { font-size: 13.8px; color: var(--ink-soft); display: flex; gap: 8px; line-height: 1.4; }
        .ep-role-list li svg { flex-shrink: 0; margin-top: 2px; color: var(--green); width: 14px; height: 14px; }
        @media (max-width: 860px) { .ep-roles-grid { grid-template-columns: 1fr; } }

        /* ---------- HOW IT WORKS ---------- */
        .ep-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; position: relative; }
        .ep-step { padding: 0 20px 0 0; position: relative; }
        .ep-step:not(:last-child)::after {
          content: ""; position: absolute; top: 19px; left: calc(100% - 8px); width: calc(100% - 4px);
          height: 1px; background: var(--border); display: none;
        }
        @media (min-width: 861px) {
          .ep-step:not(:last-child)::after { display: block; width: 40px; left: auto; right: -20px; }
        }
        .ep-step-num {
          font-family: var(--mono); font-size: 13px; color: var(--gold); border: 1px solid var(--border);
          width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          margin-bottom: 18px; background: var(--surface);
        }
        .ep-step-title { font-weight: 600; font-size: 15.5px; margin-bottom: 8px; }
        .ep-step-desc { font-size: 13.8px; color: var(--ink-soft); line-height: 1.55; }
        @media (max-width: 860px) { .ep-steps { grid-template-columns: 1fr; gap: 28px; } }

        /* ---------- CTA BAND ---------- */
        .ep-band {
          background: var(--navy); border-radius: 20px; padding: 56px 48px;
          display: flex; align-items: center; justify-content: space-between; gap: 32px; flex-wrap: wrap;
        }
        .dark .ep-band { background: var(--surface-2); }
        .ep-band-title { font-family: var(--serif); font-size: 27px; color: #fff; font-weight: 600; max-width: 460px; }
        .dark .ep-band-title { color: var(--ink); }
        .ep-band-sub { color: #D9CFF6; font-size: 14.5px; margin-top: 8px; }
        .dark .ep-band-sub { color: var(--ink-soft); }

        /* ---------- FOOTER ---------- */
        .ep-footer { border-top: 1px solid var(--border); padding: 40px 0; }
        .ep-footer-inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .ep-footer-brand { display: flex; align-items: center; gap: 9px; font-family: var(--serif); font-weight: 600; font-size: 16px; }
        .ep-footer-logo { height: 34px; width: auto; object-fit: contain; }
        .ep-footer-links { display: flex; gap: 24px; font-size: 13.5px; color: var(--ink-soft); }
        .ep-footer-links a:hover { color: var(--ink); }
        .ep-copy { font-size: 12.5px; color: var(--ink-soft); margin-top: 18px; }
      `}</style>

      {/* NAV */}
      <nav className="ep-nav">
        <div className="ep-container ep-nav-inner">
          <div className="ep-brand">
            <img src={logoIcon} alt="ExamPoint logo" className="ep-brand-mark" />
            ExamPoint
          </div>
          <div className="ep-navlinks">
            <a href="#roles">Modules</a>
            <a href="#how">How it works</a>
            <a href="#cta">Pricing</a>
          </div>
          <div className="ep-nav-right">
            <button
              className="ep-theme-btn"
              aria-label="Toggle dark mode"
              onClick={toggleTheme}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link to="/login" className="ep-signin">Sign in</Link>
            <Link to="/login" className="ep-cta">Get started</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="ep-container ep-hero">
        <div>
          <div className="ep-eyebrow">
            <span className="ep-eyebrow-dot" />
            Now scheduling Term 3 exams
          </div>
          <h1 className="ep-h1">
            Run exams that feel<br /><em>fair</em>, fast and final.
          </h1>
          <p className="ep-sub">
            ExamPoint gives admins, teachers and students one place to verify accounts,
            build timed MCQ exams, and release results the moment the clock hits zero.
          </p>
          <div className="ep-hero-actions">
            <Link to="/login" className="ep-cta lg">
              Create your account <ArrowRight size={16} />
            </Link>
            <a href="#roles" className="ep-cta lg ghost">See how it works</a>
          </div>
          <div className="ep-trustrow">
            <span><CheckCircle2 size={15} /> Admin-verified teachers &amp; students</span>
            <span><CheckCircle2 size={15} /> Auto-submit at end time</span>
            <span><CheckCircle2 size={15} /> Results emailed instantly</span>
          </div>
        </div>

        {/* <div className="ep-mock-wrap">
          <div className="ep-mock">
            <div className="ep-seal">
              <ShieldCheck size={20} />
              VERIFIED
            </div>
            <div className="ep-mock-top">
              <div>
                <div className="ep-mock-label">Physics · Grade 12</div>
                <div className="ep-mock-title">Mid-Term Assessment</div>
              </div>
              <div className="ep-mock-status">
                <span className="ep-eyebrow-dot" style={{ marginRight: 2 }} /> Scheduled
              </div>
            </div>

            <div className="ep-countdown">
              <span className="ep-countdown-label">Starts in</span>
              <span className="ep-countdown-time">
                {hh}<span className="sep">:</span>{mm}<span className="sep">:</span>{ss}
              </span>
            </div>

            <div className="ep-mock-rows">
              <div className="ep-mock-row">
                <span className="ep-mock-row-left"><Users size={15} /> Enrolled students</span>
                <b>42</b>
              </div>
              <div className="ep-mock-row">
                <span className="ep-mock-row-left"><ClipboardList size={15} /> Questions</span>
                <b>30 MCQ</b>
              </div>
              <div className="ep-mock-row">
                <span className="ep-mock-row-left"><Clock size={15} /> Duration</span>
                <b>60 min</b>
              </div>
            </div>
          </div> */}
        {/* </div> */}
      </header>

      {/* ROLES / MODULES */}
      <section className="ep-section ep-container" id="roles">
        <div className="ep-section-head">
          <div className="ep-kicker">Three modules, one system</div>
          <h2 className="ep-h2">Built around who's using it</h2>
          <p className="ep-p">
            Every role gets exactly the tools it needs — nothing borrowed from a generic dashboard template.
          </p>
        </div>

        <div className="ep-roles-grid">
          <div className="ep-role-card admin">
            <div className="ep-role-icon"><ShieldCheck size={22} /></div>
            <div>
              <div className="ep-role-tag">Admin</div>
              <div className="ep-role-title">Keeps the gate</div>
            </div>
            <ul className="ep-role-list">
              <li><CheckCircle2 size={14} /> Reviews pending teacher &amp; student sign-ups</li>
              <li><CheckCircle2 size={14} /> Approves or rejects accounts before login is allowed</li>
              <li><CheckCircle2 size={14} /> Removes any user from the system</li>
            </ul>
          </div>

          <div className="ep-role-card teacher">
            <div className="ep-role-icon"><GraduationCap size={22} /></div>
            <div>
              <div className="ep-role-tag">Teacher</div>
              <div className="ep-role-title">Builds the exam</div>
            </div>
            <ul className="ep-role-list">
              <li><CheckCircle2 size={14} /> Creates classes by subject and grade</li>
              <li><CheckCircle2 size={14} /> Schedules exams with a start and end time</li>
              <li><CheckCircle2 size={14} /> Writes MCQ papers and downloads results as PDF</li>
            </ul>
          </div>

          <div className="ep-role-card student">
            <div className="ep-role-icon"><Award size={22} /></div>
            <div>
              <div className="ep-role-tag">Student</div>
              <div className="ep-role-title">Sits the exam</div>
            </div>
            <ul className="ep-role-list">
              <li><CheckCircle2 size={14} /> Enrolls in a class after a secure PayHere payment</li>
              <li><CheckCircle2 size={14} /> Watches a live countdown until the exam opens</li>
              <li><CheckCircle2 size={14} /> Gets marks by email the moment time's up</li>
            </ul>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="ep-section ep-container" id="how">
        <div className="ep-section-head">
          <div className="ep-kicker">The path from sign-up to certificate</div>
          <h2 className="ep-h2">How it works</h2>
        </div>
        <div className="ep-steps">
          <div className="ep-step">
            <div className="ep-step-num">1</div>
            <div className="ep-step-title">Register</div>
            <div className="ep-step-desc">Teachers and students sign up with their details. Accounts start as pending.</div>
          </div>
          <div className="ep-step">
            <div className="ep-step-num">2</div>
            <div className="ep-step-title">Get verified</div>
            <div className="ep-step-desc">Admin checks the details and approves the account before login is unlocked.</div>
          </div>
          <div className="ep-step">
            <div className="ep-step-num">3</div>
            <div className="ep-step-title">Build &amp; enroll</div>
            <div className="ep-step-desc">Teachers create classes and exams. Students enroll and pay securely via PayHere.</div>
          </div>
          <div className="ep-step">
            <div className="ep-step-num">4</div>
            <div className="ep-step-title">Sit &amp; score</div>
            <div className="ep-step-desc">Exams auto-close at end time. Marks reach students by email and teachers by dashboard.</div>
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="ep-container" id="cta" style={{ paddingBottom: 96 }}>
        <div className="ep-band">
          <div>
            <div className="ep-band-title">Ready to run your first exam on ExamPoint?</div>
            <div className="ep-band-sub">Free for teachers and students. Admin approval keeps every class trustworthy.</div>
          </div>
          <Link to="/login" className="ep-cta lg" style={{ background: "var(--gold)", borderColor: "var(--gold)", color: "#1D1236" }}>
            <FileCheck2 size={16} /> Get started
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="ep-footer">
        <div className="ep-container">
          <div className="ep-footer-inner">
            <div className="ep-footer-brand">
              <img src={logoFull} alt="ExamPoint — Your Path to Success" className="ep-footer-logo" />
            </div>
            <div className="ep-footer-links">
              <a href="#roles">Modules</a>
              <a href="#how">How it works</a>
              <Link to="/login">Sign in</Link>
            </div>
          </div>
          <div className="ep-copy">© {new Date().getFullYear()} ExamPoint. Built for online exam management.</div>
        </div>
      </footer>
    </div>
  );
}