import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "./AuthLayout";
import Icon from "../../components/Icon";
import { DEMO_ACCOUNT } from "../../constants/demo";
import { useAuth } from "../../context/authStore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: true,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const redirectTo = location.state?.from || "/";

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setServerError("");
  };

  const completeSignIn = async (credentials, remember = form.remember) => {
    setBusy(true);
    setServerError("");

    try {
      const user = await signIn({ ...credentials, remember });
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!form.password) {
      nextErrors.password = "Enter your password.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    await completeSignIn({
      email: form.email.trim(),
      password: form.password,
    });
  };

  const handleDemo = async () => {
    setForm({
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
      remember: true,
    });

    await completeSignIn({
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
    }, true);
  };

  return (
    <AuthLayout>
      <div className="auth-card-head">
        <span className="auth-kicker">Welcome back</span>
        <h2>Sign in to EcoEcho</h2>
        <p>Pick up where your response team left off.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="signin-email">
            Email address
          </label>
          <div className={`input-wrap ${errors.email ? "is-invalid" : ""}`.trim()}>
            <Icon name="mail" size={17} />
            <input
              id="signin-email"
              type="email"
              className="input has-icon"
              placeholder="you@organisation.org"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="signin-password">
            Password
          </label>
          <div
            className={`input-wrap ${errors.password ? "is-invalid" : ""}`.trim()}
          >
            <Icon name="lock" size={17} />
            <input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              className="input has-icon has-action"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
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
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <div className="auth-row">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(event) => update("remember", event.target.checked)}
            />
            <span>Keep me signed in</span>
          </label>

          <button
            type="button"
            className="link-btn"
            onClick={() =>
              toast(
                "Demo mode: password reset isn't connected to a server. Use the demo account below."
              )
            }
          >
            Forgot password?
          </button>
        </div>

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
              Signing you in...
            </>
          ) : (
            <>
              Sign in
              <Icon name="arrow-right" size={17} />
            </>
          )}
        </button>
      </form>

      <div className="auth-divider">
        <span>or explore the demo</span>
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-lg btn-block"
        onClick={handleDemo}
        disabled={busy}
      >
        <Icon name="sparkles" size={17} />
        Continue with demo account
      </button>

      <div className="demo-hint">
        <span className="demo-hint-icon">
          <Icon name="shield" size={17} />
        </span>
        <div>
          <strong>Demo credentials</strong>
          <span>
            {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
          </span>
        </div>
      </div>

      <p className="auth-switch">
        New to EcoEcho? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
