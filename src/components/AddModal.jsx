import React, { useId, useState } from "react";
import Modal from "./Modal";

const TYPES = ["Fire", "Flood", "Animal", "Water", "Waste", "Air"];
const URGENCIES = [
  { value: "high", label: "High", hint: "Immediate danger" },
  { value: "medium", label: "Medium", hint: "Needs follow-up" },
  { value: "low", label: "Low", hint: "Monitor only" },
];

export default function AddModal({ onClose, onAdd }) {
  const formId = useId();
  const [form, setForm] = useState({
    title: "",
    location: "",
    type: "Fire",
    urgency: "medium",
  });
  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (form.title.trim().length < 4) {
      nextErrors.title = "Give the report a clear title (at least 4 characters).";
    }

    if (form.location.trim().length < 2) {
      nextErrors.location = "Add the area or landmark where help is needed.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onAdd({
      title: form.title.trim(),
      location: form.location.trim(),
      type: form.type,
      urgency: form.urgency,
      status: "active",
      volunteers: 0,
      lat: 28.5 + Math.random() * 0.2,
      lng: 77.15 + Math.random() * 0.25,
      time: "just now",
    });

    onClose();
  };

  return (
    <Modal
      title="New environmental report"
      description="Log an incident so coordinators and volunteers can respond."
      onClose={onClose}
    >
      <form className="form-stack" onSubmit={submit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor={`${formId}-title`}>
            Report title
          </label>
          <input
            id={`${formId}-title`}
            className={`input ${errors.title ? "is-invalid" : ""}`.trim()}
            placeholder="e.g. Waste burning near the school"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            autoFocus
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="field">
          <label className="field-label" htmlFor={`${formId}-location`}>
            Location
          </label>
          <input
            id={`${formId}-location`}
            className={`input ${errors.location ? "is-invalid" : ""}`.trim()}
            placeholder="Area, landmark, or nearest junction"
            value={form.location}
            onChange={(event) => update("location", event.target.value)}
          />
          {errors.location && <p className="field-error">{errors.location}</p>}
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor={`${formId}-type`}>
              Incident type
            </label>
            <select
              id={`${formId}-type`}
              className="input select"
              value={form.type}
              onChange={(event) => update("type", event.target.value)}
            >
              {TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <span className="field-label">Urgency</span>
            <div className="segmented" role="group" aria-label="Urgency">
              {URGENCIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`segmented-option ${
                    form.urgency === item.value ? "active" : ""
                  }`.trim()}
                  onClick={() => update("urgency", item.value)}
                  aria-pressed={form.urgency === item.value}
                  title={item.hint}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add report
          </button>
        </div>
      </form>
    </Modal>
  );
}
