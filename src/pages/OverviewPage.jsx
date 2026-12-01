import React from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import MetricCard from "../components/MetricCard";
import MapView from "../components/MapView";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { UBadge } from "../components/badges";
import { useAuth } from "../context/authStore";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export default function OverviewPage({ reports, volunteers, activities }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const unresolved = reports.filter((report) => report.status !== "resolved");
  const highUrgency = reports.filter(
    (report) => report.urgency === "high" && report.status !== "resolved"
  );
  const activeReports = reports.filter((report) => report.status === "active");
  const resolved = reports.filter((report) => report.status === "resolved");
  const available = volunteers.filter(
    (volunteer) => volunteer.status === "available"
  );
  const onTask = volunteers.filter(
    (volunteer) => volunteer.status === "on-task"
  );
  const offline = volunteers.filter(
    (volunteer) => volunteer.status === "offline"
  );

  const resolutionRate =
    reports.length > 0 ? Math.round((resolved.length / reports.length) * 100) : 0;

  const firstName = user?.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const urgentReports = highUrgency.slice(0, 4);
  const recentActivity = activities.slice(0, 6);
  const totalVolunteers = Math.max(volunteers.length, 1);

  const notFoundElsewhere = "No open reports right now.";

  return (
    <div className="page-stack">
      <section className="hero-card">
        <div className="hero-glow" aria-hidden="true" />

        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="live-dot" />
            {today} · Live overview
          </span>

          <h2>
            Good {greeting}, {firstName}.
          </h2>

          <p>
            {highUrgency.length > 0 ? (
              <>
                You have <strong>{plural(highUrgency.length, "high-urgency report")}</strong> and{" "}
                <strong>{plural(available.length, "volunteer")} ready</strong> to respond.
              </>
            ) : (
              <>
                Nothing is on fire.{" "}
                <strong>{plural(available.length, "volunteer")}</strong>{" "}
                {available.length === 1 ? "is" : "are"} ready if something comes in.
              </>
            )}
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                navigate("/reports", { state: { newReport: true } })
              }
            >
              <Icon name="plus" size={17} />
              New report
            </button>
            <button
              type="button"
              className="btn btn-hero-ghost"
              onClick={() => navigate("/ai-match")}
            >
              <Icon name="sparkles" size={17} />
              Run AI matcher
            </button>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-score">
            <span>Resolution rate</span>
            <strong>{resolutionRate}%</strong>
            <div className="progress">
              <span style={{ width: `${resolutionRate}%` }} />
            </div>
            <small>
              {resolved.length} of {reports.length || 0} reports resolved
            </small>
          </div>

          <div className="hero-mini">
            <div>
              <strong>{unresolved.length}</strong>
              <span>Open reports</span>
            </div>
            <div>
              <strong>{available.length}</strong>
              <span>Ready now</span>
            </div>
          </div>
        </div>
      </section>

      <div className="metrics-grid">
        <MetricCard
          label="Total reports"
          value={reports.length}
          sub={`${activeReports.length} active right now`}
          icon="file"
          accent="#2563eb"
        />
        <MetricCard
          label="High urgency"
          value={highUrgency.length}
          sub={
            highUrgency.length > 0
              ? "Needs an immediate response"
              : "Nothing critical open"
          }
          icon="alert"
          accent="#dc2626"
        />
        <MetricCard
          label="Volunteers ready"
          value={available.length}
          sub={`${volunteers.length} ${volunteers.length === 1 ? "person" : "people"} in the network`}
          icon="users"
          accent="#0f9f6e"
        />
        <MetricCard
          label="Resolved"
          value={resolved.length}
          sub={`${resolutionRate}% completion rate`}
          icon="check-circle"
          accent="#d97706"
        />
      </div>

      <div className="overview-grid">
        <section className="card map-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Help needed near you</h3>
              <p className="card-subtitle">
                {unresolved.length} open report
                {unresolved.length === 1 ? "" : "s"} across the city
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/reports")}
            >
              View reports
              <Icon name="chevron-right" size={16} />
            </button>
          </div>

          <div className="map-shell">
            <MapView reports={unresolved} />
          </div>

          <div className="map-legend">
            <span>
              <i className="dot dot-high" /> High
            </span>
            <span>
              <i className="dot dot-medium" /> Medium
            </span>
            <span>
              <i className="dot dot-low" /> Low
            </span>
            <span className="map-credit">Map © OpenStreetMap</span>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Needs attention</h3>
              <p className="card-subtitle">High-urgency reports still open</p>
            </div>
            <span className="count-pill">{highUrgency.length}</span>
          </div>

          {urgentReports.length === 0 ? (
            <EmptyState
              icon="check-circle"
              title="All clear"
              description={notFoundElsewhere}
            />
          ) : (
            <div className="urgent-list">
              {urgentReports.map((report) => (
                <button
                  key={report.id}
                  type="button"
                  className="urgent-item"
                  onClick={() => navigate("/reports")}
                >
                  <span className="urgency-bar" aria-hidden="true" />
                  <span className="urgent-copy">
                    <strong>{report.title}</strong>
                    <small>
                      <Icon name="map-pin" size={13} />
                      {report.location} · {report.time}
                    </small>
                  </span>
                  <UBadge v={report.urgency} />
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className="card-link"
            onClick={() => navigate("/reports")}
          >
            Open the full triage board
            <Icon name="arrow-right" size={15} />
          </button>
        </section>
      </div>

      <div className="overview-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Live activity</h3>
              <p className="card-subtitle">The latest updates from your team</p>
            </div>
            <span className="live-pill">
              <span className="status-dot" />
              Live
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon="activity"
              title="No activity yet"
              description="Actions you take in the workspace will appear here."
            />
          ) : (
            <ul className="timeline">
              {recentActivity.map((item) => (
                <li key={item.id} className="timeline-item">
                  <span
                    className="timeline-dot"
                    style={{ background: item.color || "#0f9f6e" }}
                  />
                  <div className="timeline-body">
                    <p>{item.text}</p>
                    <small>{item.time}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Team readiness</h3>
              <p className="card-subtitle">Availability across the network</p>
            </div>
            <span className="count-pill">{volunteers.length}</span>
          </div>

          <div className="readiness-list">
            <div className="readiness-row">
              <div className="readiness-label">
                <span className="dot dot-low" />
                Available
                <strong>{available.length}</strong>
              </div>
              <div className="progress progress-lg">
                <span
                  style={{
                    width: `${(available.length / totalVolunteers) * 100}%`,
                    background: "#16a34a",
                  }}
                />
              </div>
            </div>

            <div className="readiness-row">
              <div className="readiness-label">
                <span className="dot dot-medium" />
                On task
                <strong>{onTask.length}</strong>
              </div>
              <div className="progress progress-lg">
                <span
                  style={{
                    width: `${(onTask.length / totalVolunteers) * 100}%`,
                    background: "#2563eb",
                  }}
                />
              </div>
            </div>

            <div className="readiness-row">
              <div className="readiness-label">
                <span className="dot dot-muted" />
                Offline
                <strong>{offline.length}</strong>
              </div>
              <div className="progress progress-lg">
                <span
                  style={{
                    width: `${(offline.length / totalVolunteers) * 100}%`,
                    background: "#94a3b8",
                  }}
                />
              </div>
            </div>
          </div>

          <div className="readiness-note">
            <Icon name="sparkles" size={17} />
            <p>
              {available.length > 0
                ? `${plural(available.length, "volunteer")} can be matched to open reports right now.`
                : "No one is available — add a volunteer or check back soon."}
            </p>
          </div>

          <button
            type="button"
            className="card-link"
            onClick={() => navigate("/volunteers")}
          >
            Manage volunteer network
            <Icon name="arrow-right" size={15} />
          </button>
        </section>
      </div>
    </div>
  );
}
