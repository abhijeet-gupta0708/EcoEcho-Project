import React, { useId, useState } from "react";
import Modal from "./Modal";

export default function AddVolunteerModal({ onClose, onAdd }) {
  const formId = useId();
  const [form, setForm] = useState({
    name: "",
    location: "",
    skills: "",
    status: "available",
  });
  const [errors, setErrors] = useState({});

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = "Enter the volunteer's full name.";
    }

    if (form.location.trim().length < 2) {
      nextErrors.location = "Add a base area so matches stay relevant.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const skills = form.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    onAdd({
      name: form.name.trim(),
      location: form.location.trim(),
      skills: skills.length > 0 ? skills : ["General Support"],
      status: form.status,
      tasks: 0,
      currentTask: "",
      joined: new Date().toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      }),
    });

    onClose();
  };

  return (
    <Modal
      title="Add a volunteer"
      description="Build the response network by adding a new team member."
      onClose={onClose}
    >
      <form className="form-stack" onSubmit={submit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor={`${formId}-name`}>
            Full name
          </label>
          <input
            id={`${formId}-name`}
            className={`input ${errors.name ? "is-invalid" : ""}`.trim()}
            placeholder="e.g. Meera Iyer"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            autoFocus
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="field">
          <label className="field-label" htmlFor={`${formId}-location`}>
            Base location
          </label>
          <input
            id={`${formId}-location`}
            className={`input ${errors.location ? "is-invalid" : ""}`.trim()}
            placeholder="e.g. Dwarka, New Delhi"
            value={form.location}
            onChange={(event) => update("location", event.target.value)}
          />
          {errors.location && <p className="field-error">{errors.location}</p>}
        </div>

        <div className="field">
          <label className="field-label" htmlFor={`${formId}-skills`}>
            Skills
          </label>
          <input
            id={`${formId}-skills`}
            className="input"
            placeholder="First Aid, Rescue, Logistics"
            value={form.skills}
            onChange={(event) => update("skills", event.target.value)}
          />
          <p className="field-hint">Separate each skill with a comma.</p>
        </div>

        <div className="field">
          <label className="field-label" htmlFor={`${formId}-status`}>
            Availability
          </label>
          <select
            id={`${formId}-status`}
            className="input select"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            <option value="available">Available</option>
            <option value="on-task">On task</option>
            <option value="offline">Offline</option>
          </select>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add volunteer
          </button>
        </div>
      </form>
    </Modal>
  );
}
