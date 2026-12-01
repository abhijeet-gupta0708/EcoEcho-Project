import React from "react";
import Icon from "../../components/Icon";
import ThemeToggle from "../../components/ThemeToggle";

const POINTS = [
  {
    icon: "map-pin",
    title: "Live incident map",
    text: "See every open report and its urgency at a glance.",
  },
  {
    icon: "sparkles",
    title: "AI volunteer matching",
    text: "Pair skills with needs in seconds, not spreadsheets.",
  },
  {
    icon: "shield",
    title: "Runs without a backend",
    text: "Your demo workspace and data stay in this browser.",
  },
];

const STATS = [
  { value: "6", label: "Live reports" },
  { value: "24", label: "Volunteers" },
  { value: "88%", label: "Resolved" },
];

export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <div className="auth-orb auth-orb-a" aria-hidden="true" />
        <div className="auth-orb auth-orb-b" aria-hidden="true" />
        <div className="auth-grid-lines" aria-hidden="true" />

        <div className="auth-brand-inner">
          <div className="auth-logo">
            <span className="brand-mark">
              <Icon name="leaf" size={22} />
            </span>
            <span className="brand-text">
              <strong>EcoEcho AI</strong>
              <small>NGO Command Center</small>
            </span>
          </div>

          <div className="auth-brand-copy">
            <span className="auth-pill">
              <Icon name="sparkles" size={14} />
              AI-assisted response coordination
            </span>

            <h1>
              Turn every report into <span>real-world action.</span>
            </h1>

            <p>
              EcoEcho helps community teams triage environmental incidents,
              mobilize volunteers, and match the right skills to the right
              crisis.
            </p>

            <ul className="auth-points">
              {POINTS.map((point) => (
                <li key={point.title}>
                  <span className="auth-point-icon">
                    <Icon name={point.icon} size={17} />
                  </span>
                  <span>
                    <strong>{point.title}</strong>
                    <small>{point.text}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="auth-stat-row">
            {STATS.map((stat) => (
              <div key={stat.label} className="auth-stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>

          <p className="auth-brand-foot">
            Built for community response teams · Demo workspace
          </p>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-panel-bar">
          <span className="demo-pill">
            <span className="status-dot" />
            No backend required
          </span>
          <ThemeToggle />
        </div>

        <div className="auth-card">{children}</div>

        <p className="auth-footnote">
          <Icon name="shield" size={14} />
          Demo authentication — data stays in this browser.
        </p>
      </main>
    </div>
  );
}
