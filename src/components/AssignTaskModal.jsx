import React, { useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import EmptyState from "./EmptyState";

export default function AssignTaskModal({
  volunteer,
  reports,
  onClose,
  onAssign,
}) {
  const [query, setQuery] = useState("");

  const openReports = reports.filter(
    (report) =>
      report.status !== "resolved" &&
      `${report.title} ${report.location} ${report.type}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  return (
    <Modal
      title={`Assign work to ${volunteer.name}`}
      description="Pick an open report. The volunteer's status and task count update automatically."
      onClose={onClose}
    >
      <div className="search-field full">
        <Icon name="search" size={17} />
        <input
          className="input"
          placeholder="Search open reports..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />
      </div>

      <div className="assign-list">
        {openReports.length === 0 ? (
          <EmptyState
            icon="check-circle"
            title="No matching open reports"
            description="Try a different search or create a new report first."
          />
        ) : (
          openReports.map((report) => (
            <button
              key={report.id}
              type="button"
              className="assign-item"
              onClick={() => {
                onAssign(report);
                onClose();
              }}
            >
              <div>
                <strong>{report.title}</strong>
                <small>
                  {report.location} · {report.type} · {report.time}
                </small>
              </div>
              <span className={`badge ${
                report.urgency === "high"
                  ? "badge-red"
                  : report.urgency === "medium"
                    ? "badge-amber"
                    : "badge-green"
              }`}>
                {report.urgency}
              </span>
            </button>
          ))
        )}
      </div>
    </Modal>
  );
}
