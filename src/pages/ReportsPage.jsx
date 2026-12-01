import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PageHeader from "../components/PageHeader";
import AddModal from "../components/AddModal";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { UBadge, SBadge } from "../components/badges";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
  { id: "active", label: "Active" },
  { id: "in-progress", label: "In progress" },
  { id: "resolved", label: "Resolved" },
];

const TYPES = ["Fire", "Flood", "Animal", "Water", "Waste", "Air"];

export default function ReportsPage({ reports, setReports, onLog }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(() =>
    Boolean(location.state?.newReport)
  );
  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (location.state?.newReport) {
      navigate("/reports", { replace: true, state: null });
    }
  }, [location.state, navigate]);

  const counts = useMemo(() => {
    const next = { all: reports.length };

    reports.forEach((report) => {
      next[report.urgency] = (next[report.urgency] || 0) + 1;
      next[report.status] = (next[report.status] || 0) + 1;
    });

    return next;
  }, [reports]);

  const filteredReports = useMemo(() => {
    const search = query.trim().toLowerCase();

    return reports.filter((report) => {
      const matchesFilter =
        filter === "all"
          ? true
          : ["high", "medium", "low"].includes(filter)
            ? report.urgency === filter
            : report.status === filter;

      const matchesSearch =
        !search ||
        `${report.title} ${report.location} ${report.type}`
          .toLowerCase()
          .includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [reports, filter, query]);

  const addReport = (report) => {
    const nextReport = { ...report, id: `report-${Date.now()}` };

    setReports((previous) => [nextReport, ...previous]);
    toast.success("New report added to the triage board.");
    onLog?.(`New report: ${report.title}`, "#dc2626");
  };

  const updateReport = (id, updates) => {
    setReports((previous) =>
      previous.map((report) =>
        report.id === id ? { ...report, ...updates } : report
      )
    );
  };

  const saveSelected = () => {
    if (!selected) return;

    if (selected.title.trim().length < 4 || selected.location.trim().length < 2) {
      toast.error("Add a valid title and location before saving.");
      return;
    }

    updateReport(selected.id, {
      ...selected,
      title: selected.title.trim(),
      location: selected.location.trim(),
    });

    toast.success("Report updated.");
    setSelected(null);
  };

  const resolveSelected = () => {
    if (!selected) return;

    updateReport(selected.id, { ...selected, status: "resolved" });
    toast.success("Report marked as resolved.");
    onLog?.(`Resolved: ${selected.title}`, "#16a34a");
    setSelected(null);
  };

  const deleteReport = () => {
    if (!confirmDelete) return;

    setReports((previous) =>
      previous.filter((report) => report.id !== confirmDelete.id)
    );
    toast.success("Report deleted.");
    onLog?.(`Report deleted: ${confirmDelete.title}`, "#64748b");
    setConfirmDelete(null);
    setSelected(null);
  };

  const resetFilters = () => {
    setFilter("all");
    setQuery("");
  };

  const hasFilters = filter !== "all" || query.trim().length > 0;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Incident triage"
        title="Environmental reports"
        subtitle="Track every case from first report to resolution."
      >
        <span className="page-count">{reports.length} total</span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          <Icon name="plus" size={17} />
          New report
        </button>
      </PageHeader>

      <section className="card">
        <div className="toolbar">
          <div className="chips" role="group" aria-label="Filter reports">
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
              placeholder="Search title, area, or type..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search reports"
            />
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <EmptyState
            icon="file"
            title={hasFilters ? "No reports match this view" : "No reports yet"}
            description={
              hasFilters
                ? "Try a different filter or clear the search to see everything."
                : "Log the first incident to start coordinating your response."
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
                  onClick={() => setShowModal(true)}
                >
                  <Icon name="plus" size={15} />
                  Add the first report
                </button>
              )
            }
          />
        ) : (
          <div className="reports-table">
            <div className="table-head" aria-hidden="true">
              <span>Report</span>
              <span>Location</span>
              <span>Urgency</span>
              <span>Status</span>
              <span>Team</span>
              <span />
            </div>

            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="table-row"
                role="button"
                tabIndex={0}
                onClick={() => setSelected({ ...report })}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected({ ...report });
                  }
                }}
              >
                <div className="table-title">
                  <strong>{report.title}</strong>
                  <small>
                    {report.type} · {report.time || "just now"}
                  </small>
                </div>

                <div className="table-cell table-location">
                  <Icon name="map-pin" size={15} />
                  {report.location}
                </div>

                <div>
                  <UBadge v={report.urgency} />
                </div>

                <div>
                  <SBadge v={report.status} />
                </div>

                <div className="table-cell table-team">
                  <Icon name="users" size={15} />
                  {report.volunteers || 0}
                </div>

                <div className="table-arrow" aria-hidden="true">
                  <Icon name="chevron-right" size={17} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showModal && (
        <AddModal onClose={() => setShowModal(false)} onAdd={addReport} />
      )}

      {selected && (
        <Modal
          title="Report details"
          description="Update the incident, resolve it, or remove it from the board."
          onClose={() => setSelected(null)}
        >
          <div className="form-stack">
            <div className="detail-meta">
              <span className="badge badge-gray">
                <Icon name="clock" size={13} />
                {selected.time || "just now"}
              </span>
              <span className="badge badge-gray">#{String(selected.id).slice(-5)}</span>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="edit-report-title">
                Report title
              </label>
              <input
                id="edit-report-title"
                className="input"
                value={selected.title}
                onChange={(event) =>
                  setSelected({ ...selected, title: event.target.value })
                }
              />
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="field-label" htmlFor="edit-report-location">
                  Location
                </label>
                <input
                  id="edit-report-location"
                  className="input"
                  value={selected.location}
                  onChange={(event) =>
                    setSelected({ ...selected, location: event.target.value })
                  }
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="edit-report-type">
                  Type
                </label>
                <select
                  id="edit-report-type"
                  className="input select"
                  value={selected.type}
                  onChange={(event) =>
                    setSelected({ ...selected, type: event.target.value })
                  }
                >
                  {TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="field-label" htmlFor="edit-report-urgency">
                  Urgency
                </label>
                <select
                  id="edit-report-urgency"
                  className="input select"
                  value={selected.urgency}
                  onChange={(event) =>
                    setSelected({ ...selected, urgency: event.target.value })
                  }
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="edit-report-status">
                  Status
                </label>
                <select
                  id="edit-report-status"
                  className="input select"
                  value={selected.status}
                  onChange={(event) =>
                    setSelected({ ...selected, status: event.target.value })
                  }
                >
                  <option value="active">Active</option>
                  <option value="in-progress">In progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>

            <div className="modal-actions modal-actions-split">
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={() => setConfirmDelete(selected)}
              >
                <Icon name="trash" size={16} />
                Delete
              </button>

              <div className="modal-actions-right">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resolveSelected}
                >
                  <Icon name="check" size={16} />
                  Resolve
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={saveSelected}
                >
                  Save changes
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this report?"
          description={`“${confirmDelete.title}” will be removed from the board. This can't be undone.`}
          confirmLabel="Delete report"
          onConfirm={deleteReport}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
