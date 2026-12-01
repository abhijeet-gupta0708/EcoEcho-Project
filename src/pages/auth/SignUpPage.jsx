import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "./AuthLayout";
import Icon from "../../components/Icon";
import { useAuth } from "../../context/authStore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ["NGO Admin", "Coordinator", "Volunteer", "Analyst"];
const STRENGTH_LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"];

function passwordScore(password) {
  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  return score;
}

export default function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    role: "NGO Admin",
    password: "",
    confirm: "",
    accepted: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const score = passwordScore(form.password);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setServerError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = "Enter your full name.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Enter your work email.";
    } else if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (form.password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }

    if (form.confirm !== form.password) {
      nextErrors.confirm = "Passwords don't match yet.";
    }

    if (!form.accepted) {
      nextErrors.accepted = "Please acknowledge the demo terms.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setBusy(true);
    setServerError("");

    try {
      const user = await signUp({
        name: form.name,
        email: form.email,
        organization: form.organization,
        role: form.role,
        password: form.password,
      });

      toast.success(`Account created. Welcome aboard, ${user.name.split(" ")[0]}!`);
      navigate("/", { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card-head">
        <span className="auth-kicker">Get started</span>
        <h2>Create your workspace</h2>
        <p>Set up a local EcoEcho account in under a minute.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="signup-name">
              Full name
            </label>
            <input
              id="signup-name"
              className={`input ${errors.name ? "is-invalid" : ""}`.trim()}
              placeholder="Aarav Sharma"
              autoComplete="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="signup-email">
              Work email
            </label>
            <input
              id="signup-email"
              type="email"
              className={`input ${errors.email ? "is-invalid" : ""}`.trim()}
              placeholder="you@organisation.org"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="signup-org">
              Organisation <span className="optional">optional</span>
            </label>
            <div className="input-wrap">
              <Icon name="building" size={17} />
              <input
                id="signup-org"
                className="input has-icon"
                placeholder="EcoEcho Foundation"
                autoComplete="organization"
                value={form.organization}
                onChange={(event) => update("organization", event.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="signup-role">
              Your role
            </label>
            <select
              id="signup-role"
              className="input select"
              value={form.role}
              onChange={(event) => update("role", event.target.value)}
            >
              {ROLES.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="signup-password">
            Password
          </label>
          <div
            className={`input-wrap ${errors.password ? "is-invalid" : ""}`.trim()}
          >
            <Icon name="lock" size={17} />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              className="input has-icon has-action"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword((show) => !show)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} size={17} />
            </button>
          </div>

          {form.password && (
            <div className="password-strength">
              <div className="strength-bars">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`strength-bar ${index < score ? "filled" : ""}`.trim()}
                    data-score={score}
                  />
                ))}
              </div>
              <span className="strength-label">
                {STRENGTH_LABELS[score]} password
              </span>
            </div>
          )}

          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="signup-confirm">
            Confirm password
          </label>
          <input
            id="signup-confirm"
            type={showPassword ? "text" : "password"}
            className={`input ${errors.confirm ? "is-invalid" : ""}`.trim()}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={(event) => update("confirm", event.target.value)}
          />
          {errors.confirm && <p className="field-error">{errors.confirm}</p>}
        </div>

        <label className="checkbox checkbox-block">
          <input
            type="checkbox"
            checked={form.accepted}
            onChange={(event) => update("accepted", event.target.checked)}
          />
          <span>
            I understand this is a front-end demo. My account and workspace data
            stay in this browser.
          </span>
        </label>
        {errors.accepted && <p className="field-error">{errors.accepted}</p>}

        {serverError && (
          <div className="form-alert" role="alert">
            <Icon name="alert" size={17} />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-block"
          disabled={busy}
        >
          {busy ? (
            <>
              <span className="spinner spinner-sm" />
              Creating your workspace...
            </>
          ) : (
            <>
              Create account
              <Icon name="arrow-right" size={17} />
            </>
          )}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
