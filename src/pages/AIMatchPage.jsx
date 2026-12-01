import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { UBadge } from "../components/badges";

const SKILL_MAP = {
  Fire: ["Fire Safety", "Rescue", "First Aid"],
  Flood: ["Rescue", "Logistics", "First Aid"],
  Animal: ["Medical", "Rescue"],
  Water: ["Medical", "Technical"],
  Waste: ["Logistics", "Data Entry"],
  Air: ["Technical", "Communication"],
};

const PHASES = [
  "Scanning active reports",
  "Scoring volunteer skills",
  "Building best-fit pairs",
];

function scoreMatch(volunteer, report) {
  const expectedSkills = SKILL_MAP[report.type] || [];
  const matchedSkills = (volunteer.skills || []).filter((skill) =>
    expectedSkills.includes(skill)
  );

  let score = 63 + Math.min(matchedSkills.length, 2) * 11;

  if ((volunteer.skills || []).includes("General Support")) score += 3;

  const volunteerArea = (volunteer.location || "").toLowerCase();
  const reportArea = (report.location || "").toLowerCase();

  if (
    volunteerArea &&
    reportArea &&
    (volunteerArea.includes(reportArea) || reportArea.includes(volunteerArea))
  ) {
    score += 7;
  }

  score += Math.min(volunteer.tasks || 0, 9) % 3;

  return { score: Math.min(score, 98), matchedSkills };
}

export default function AIMatchPage({
  reports,
  volunteers,
  setVolunteers,
  setReports,
  onLog,
}) {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [results, setResults] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    if (!running) return undefined;

    const interval = setInterval(() => {
      setPhase((current) => (current + 1) % PHASES.length);
    }, 560);

    return () => clearInterval(interval);
  }, [running]);

  const runMatch = () => {
    if (running) return;

    const activeReports = reports.filter((report) => report.status === "active");
    const availableVolunteers = volunteers.filter(
      (volunteer) => volunteer.status === "available"
    );

    if (activeReports.length === 0) {
      toast.error("There are no active reports to match right now.");
      return;
    }

    if (availableVolunteers.length === 0) {
      toast.error("No volunteers are available. Update availability first.");
      return;
    }

    setRunning(true);
    setPhase(0);
    setResults([]);
    setAssigned([]);
    setHasRun(false);

    setTimeout(() => {
      const pool = [...availableVolunteers];

      const pairs = activeReports
        .map((report) => {
          if (pool.length === 0) return null;

          const scored = pool
            .map((volunteer) => ({
              volunteer,
              ...scoreMatch(volunteer, report),
            }))
            .sort((a, b) => b.score - a.score);

          const best = scored[0];

          pool.splice(
            pool.findIndex((volunteer) => volunteer.id === best.volunteer.id),
            1
          );

          return { report, ...best };
        })
        .filter(Boolean);

      setResults(pairs);
      setRunning(false);
      setHasRun(true);
    }, 1750);
  };

  const assignVolunteer = (item) => {
    const key = `${item.report.id}-${item.volunteer.id}`;

    if (assigned.includes(key)) return;

    setVolunteers((previous) =>
      previous.map((volunteer) =>
        volunteer.id === item.volunteer.id
          ? {
              ...volunteer,
              status: "on-task",
              tasks: (volunteer.tasks || 0) + 1,
              currentTask: item.report.title,
            }
          : volunteer
      )
    );

    setReports?.((previous) =>
      previous.map((report) =>
        report.id === item.report.id
          ? {
              ...report,
              status: report.status === "active" ? "in-progress" : report.status,
              volunteers: (report.volunteers || 0) + 1,
            }
          : report
      )
    );

    setAssigned((previous) => [...previous, key]);
    toast.success(`${item.volunteer.name} assigned to ${item.report.title}.`);
    onLog?.(
      `AI matched: ${item.volunteer.name} → ${item.report.title}`,
      "#0891b2"
    );
  };

  return (
    <div className="page-stack">
      <section className="match-hero">
        <div className="match-hero-icon">
          <Icon name="sparkles" size={26} />
        </div>

        <div className="match-hero-copy">
          <span className="hero-eyebrow">AI-assisted dispatch</span>
          <h2>Match skills to needs in seconds.</h2>
          <p>
            The matcher scores available volunteers against every active report
            using skills, location, and experience — then suggests the best-fit
            pairs.
          </p>

          <div className="match-chips">
            <span>
              <Icon name="shield" size={14} />
              Runs locally
            </span>
            <span>
              <Icon name="users" size={14} />
              No duplicate assignments
            </span>
            <span>
              <Icon name="activity" size={14} />
              Updates the board instantly
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-match"
          onClick={runMatch}
          disabled={running}
        >
          {running ? (
            <>
              <span className="spinner spinner-sm" />
              Matching...
            </>
          ) : (
            <>
              <Icon name="sparkles" size={17} />
              Run auto-match
            </>
          )}
        </button>
      </section>

      {running && (
        <section className="card match-loading">
          <span className="spinner" />
          <div>
            <h3>Finding the best responders</h3>
            <p>{PHASES[phase]}...</p>
          </div>
          <div className="match-phases" aria-hidden="true">
            {PHASES.map((item, index) => (
              <span
                key={item}
                className={`match-phase ${index <= phase ? "active" : ""}`.trim()}
              />
            ))}
          </div>
        </section>
      )}

      {!running && hasRun && results.length > 0 && (
        <section className="match-results">
          <div className="results-head">
            <div>
              <h3>Matches ready</h3>
              <p>
                {results.length} report{results.length === 1 ? "" : "s"} paired
                from {volunteers.filter((v) => v.status === "available").length}{" "}
                currently available volunteers
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={runMatch}>
              <Icon name="refresh" size={15} />
              Run again
            </button>
          </div>

          <div className="match-grid">
            {results.map((item) => {
              const key = `${item.report.id}-${item.volunteer.id}`;
              const isAssigned = assigned.includes(key);

              return (
                <article key={key} className="match-card">
                  <div className="match-report">
                    <span className="match-label">Report</span>
                    <strong>{item.report.title}</strong>
                    <small>
                      <Icon name="map-pin" size={13} />
                      {item.report.location} · {item.report.type}
                    </small>
                    <UBadge v={item.report.urgency} />
                  </div>

                  <div className="match-arrow" aria-hidden="true">
                    <Icon name="arrow-right" size={18} />
                  </div>

                  <div className="match-volunteer">
                    <span className="match-label">Best match</span>
                    <div className="match-volunteer-row">
                      <Avatar name={item.volunteer.name} size="sm" />
                      <div>
                        <strong>{item.volunteer.name}</strong>
                        <small>
                          {item.matchedSkills.length > 0
                            ? `Matched on ${item.matchedSkills.join(" + ")}`
                            : item.volunteer.location}
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="match-score">
                    <div
                      className="score-ring"
                      style={{
                        background: `conic-gradient(var(--brand) ${
                          item.score * 3.6
                        }deg, var(--surface-2) 0)`,
                      }}
                    >
                      <span>{item.score}%</span>
                    </div>
                    <small>match</small>
                  </div>

                  <button
                    type="button"
                    className={`btn btn-sm ${
                      isAssigned ? "btn-secondary" : "btn-primary"
                    }`.trim()}
                    onClick={() => assignVolunteer(item)}
                    disabled={isAssigned}
                  >
                    {isAssigned ? (
                      <>
                        <Icon name="check" size={15} />
                        Assigned
                      </>
                    ) : (
                      "Assign"
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {!running && hasRun && results.length === 0 && (
        <section className="card">
          <EmptyState
            icon="sparkles"
            title="No matches this round"
            description="Add active reports or make more volunteers available, then run the matcher again."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={runMatch}
              >
                Try again
              </button>
            }
          />
        </section>
      )}

      {!running && !hasRun && (
        <section className="match-empty-grid">
          <div className="card match-tip">
            <span className="match-tip-icon">
              <Icon name="file" size={20} />
            </span>
            <h3>1. Reports come in</h3>
            <p>
              Active reports are scanned for type, location, and urgency before
              any assignment is suggested.
            </p>
          </div>
          <div className="card match-tip">
            <span className="match-tip-icon">
              <Icon name="users" size={20} />
            </span>
            <h3>2. Skills are scored</h3>
            <p>
              Each available volunteer gets a fit score based on matching skills,
              nearby location, and experience.
            </p>
          </div>
          <div className="card match-tip">
            <span className="match-tip-icon">
              <Icon name="check-circle" size={20} />
            </span>
            <h3>3. You stay in control</h3>
            <p>
              Review every suggestion and assign with one tap. Nothing is
              dispatched automatically.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
