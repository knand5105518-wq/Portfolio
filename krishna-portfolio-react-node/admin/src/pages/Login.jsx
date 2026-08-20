import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, LogIn, ShieldCheck, Sparkles, Database } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Field } from "../components/ui/Field.jsx";
import { LoadingState } from "../components/ui/States.jsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const { login, status } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (status === "loading") return <LoadingState label="Checking your session…" />;
  if (status === "authed") return <Navigate to={location.state?.from || "/"} replace />;

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  // Validate in the browser first so obvious mistakes never hit the API.
  function validate() {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(form.email.trim())) next.email = "Enter a valid email address";

    if (!form.password) next.password = "Password is required";
    else if (form.password.length < 8) next.password = "Password must be at least 8 characters";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const admin = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${admin.name.split(" ")[0]}`);
      navigate(location.state?.from || "/", { replace: true });
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-wrap">
      <aside className="login-aside">
        <div className="sidebar-brand" style={{ padding: 0 }}>
          <span className="mark" aria-hidden="true">
            KN
          </span>
          <span>
            <strong>Krishna Nand</strong>
            <span>Portfolio Admin</span>
          </span>
        </div>

        <div>
          <h2>
            Everything on your portfolio, <em>controlled from one place.</em>
          </h2>
          <p>
            Update your profile, publish projects, track experience and read every message that
            comes through the contact form.
          </p>
          <ul className="login-points">
            <li>
              <ShieldCheck size={16} aria-hidden="true" /> JWT protected admin access
            </li>
            <li>
              <Database size={16} aria-hidden="true" /> MongoDB-backed content management
            </li>
            <li>
              <Sparkles size={16} aria-hidden="true" /> Instant updates across the site
            </li>
          </ul>
        </div>

        <small style={{ color: "var(--faint)" }}>
          © {new Date().getFullYear()} Krishna Nand Vishwakarma
        </small>
      </aside>

      <main className="login-main">
        <div className="login-card">
          <span className="mark" aria-hidden="true">
            KN
          </span>

          <div>
            <h1>Admin sign in</h1>
            <p className="sub">Enter your credentials to open the dashboard.</p>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form className="login-form" onSubmit={submit} noValidate>
            <Field label="Email address" error={errors.email} required>
              <input
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                value={form.email}
                onChange={update("email")}
                autoFocus
              />
            </Field>

            <Field label="Password" error={errors.password} required>
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={form.password}
                  onChange={update("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>

            <Button type="submit" icon={LogIn} loading={submitting} block>
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
