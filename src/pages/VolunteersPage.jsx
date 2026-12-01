import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../components/PageHeader";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import AddVolunteerModal from "../components/AddVolunteerModal";
import AssignTaskModal from "../components/AssignTaskModal";
import Icon from "../components/Icon";
import { VBadge } from "../components/badges";

const FILTERS = [
  { id: "all", label: "Everyone" },
  { id: "available", label: "Available" },
  { id: "on-task", label: "On task" },
  { id: "offline", label: "Offline" },
];

export default function VolunteersPage({
  volunteers,
  setVolunteers,
  reports,
  setReports,
  onLog,
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);

  const counts = useMemo(() => {
    const next = { all: volunteers.length };

    volunteers.forEach((volunteer) => {
      next[volunteer.status] = (next[volunteer.status] || 0) + 1;
    });

    return next;
  }, [volunteers]);

  const filteredVolunteers = useMemo(() => {
    const search = query.trim().toLowerCase();

    return volunteers.filter((volunteer) => {
      const matchesFilter =
        filter === "all" ? true : volunteer.status === filter;

      const matchesSearch =
        !search ||
        `${volunteer.name} ${volunteer.location} ${(volunteer.skills || []).join(
          " "
        )}`
          .toLowerCase()
          .includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [volunteers, filter, query]);

  const changeStatus = (volunteer, status) => {
    setVolunteers((previous) =>
      previous.map((entry) =>
        entry.id === volunteer.id ? { ...entry, status } : entry
      )
    );

    const label = status === "on-task" ? "on task" : status;
    toast.success(`${volunteer.name} is now ${label}.`);
  };

  const assignTask = (volunteer, report) => {
    setVolunteers((previous) =>
      previous.map((entry) =>
        entry.id === volunteer.id
          ? {
              ...entry,
              status: "on-task",
              tasks: entry.tasks + 1,
              currentTask: report.title,
            }
          : entry
      )
    );

    setReports?.((previous) =>
      previous.map((entry) =>
        entry.id === report.id
          ? {
              ...entry,
              status: entry.status === "active" ? "in-progress" : entry.status,
              volunteers: (entry.volunteers || 0) + 1,
            }
          : entry
      )
    );

    toast.success(`${volunteer.name} assigned to ${report.title}.`);
    onLog?.(`${volunteer.name} assigned to ${report.title}`, "#2563eb");
  };

  const addVolunteer = (volunteer) => {
    const nextVolunteer = {
      ...volunteer,
      id: `volunteer-${Date.now()}`,
    };

    setVolunteers((previous) => [...previous, nextVolunteer]);
    toast.success(`${volunteer.name} joined the volunteer network.`);
    onLog?.(`New volunteer: ${volunteer.name}`, "#0f9f6e");
  };

  const resetFilters = () => {
    setFilter("all");
    setQuery("");
  };

  const hasFilters = filter !== "all" || query.trim().length > 0;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Response network"
        title="Volunteers"
        subtitle="Keep availability fresh so the right person is always reachable."
      >
        <span className="page-count">
          {counts.available || 0} available
        </span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          <Icon name="plus" size={17} />
          Add volunteer
        </button>
      </PageHeader>

      <section className="card">
        <div className="toolbar">
          <div className="chips" role="group" aria-label="Filter volunteers">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${filter === item.id ? "active" : ""}`.trim()}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                <span>{counts[item.id] || 0}</span>
              </button>
            ))}
          </div>

          <div className="search-field">
            <Icon name="search" size={17} />
            <input
              className="input"
              type="search"
              placeholder="Search name, area, or skill..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search volunteers"
            />
          </div>
        </div>

        {filteredVolunteers.length === 0 ? (
          <EmptyState
            icon="users"
            title={
              hasFilters
                ? "No volunteers match this view"
                : "Your network is empty"
            }
            description={
              hasFilters
                ? "Try a different filter or clear the search."
                : "Add your first volunteer to start matching people to reports."
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowForm(true)}
                >
                  <Icon name="plus" size={15} />
                  Add volunteer
                </button>
              )
            }
          />
        ) : (
          <div className="volunteer-grid">
            {filteredVolunteers.map((volunteer) => {
              const skills =
                volunteer.skills?.length > 0
                  ? volunteer.skills
                  : ["General Support"];

              return (
                <article key={volunteer.id} className="volunteer-card">
                  <div className="volunteer-head">
                    <Avatar name={volunteer.name} size="lg" />
                    <div className="volunteer-identity">
                      <h3>{volunteer.name}</h3>
                      <p>
                        <Icon name="map-pin" size={13} />
                        {volunteer.location}
                      </p>
                    </div>
                    <VBadge v={volunteer.status} />
                  </div>

                  <div className="skill-list">
                    {skills.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>

                  {volunteer.currentTask && (
                    <div className="task-banner">
                      <Icon name="activity" size={15} />
                      <span>
                        Working on <strong>{volunteer.currentTask}</strong>
                      </span>
                    </div>
                  )}

                  <div className="volunteer-meta">
                    <div>
                      <strong>{volunteer.tasks}</strong>
                      <span>tasks completed</span>
                    </div>
                    <div>
                      <strong>{volunteer.joined || "New"}</strong>
                      <span>joined</span>
                    </div>
                  </div>

                  <div className="volunteer-actions">
                    <label className="visually-hidden" htmlFor={`status-${volunteer.id}`}>
                      Availability for {volunteer.name}
                    </label>
                    <select
                      id={`status-${volunteer.id}`}
                      className="input select status-select"
                      value={volunteer.status}
                      onChange={(event) =>
                        changeStatus(volunteer, event.target.value)
                      }
                    >
                      <option value="available">Available</option>
                      <option value="on-task">On task</option>
                      <option value="offline">Offline</option>
                    </select>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setAssignTarget(volunteer)}
                    >
                      Assign work
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {showForm && (
        <AddVolunteerModal
          onClose={() => setShowForm(false)}
          onAdd={addVolunteer}
        />
      )}

      {assignTarget && (
        <AssignTaskModal
          volunteer={assignTarget}
          reports={reports}
          onClose={() => setAssignTarget(null)}
          onAssign={(report) => assignTask(assignTarget, report)}
        />
      )}
    </div>
  );
}
