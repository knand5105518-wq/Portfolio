import React, { useState } from "react";
import { Save, KeyRound, LogOut, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { api, tokenStore } from "../lib/api.js";
import { formatDateTime } from "../lib/format.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Field } from "../components/ui/Field.jsx";
import { ConfirmDialog } from "../components/ui/Modal.jsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BLANK_PASSWORD = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function Settings() {
  const { admin, setAdmin, logout } = useAuth();
  const toast = useToast();

  const [account, setAccount] = useState({ name: admin?.name || "", email: admin?.email || "" });
  const [accountErrors, setAccountErrors] = useState({});
  const [savingAccount, setSavingAccount] = useState(false);

  const [passwords, setPasswords] = useState(BLANK_PASSWORD);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const [confirmLogout, setConfirmLogout] = useState(false);

  function validateAccount() {
    const next = {};
    if (!account.name.trim()) next.name = "Name is required";
    else if (account.name.trim().length < 2) next.name = "Name must be at least 2 characters";

    if (!account.email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(account.email.trim())) next.email = "Enter a valid email address";

    setAccountErrors(next);
    return Object.keys(next).length === 0;
  }

  async function saveAccount(event) {
    event.preventDefault();
    if (!validateAccount()) return;

    setSavingAccount(true);
    try {
      const { data } = await api.auth.updateAccount({
        name: account.name.trim(),
        email: account.email.trim(),
      });
      setAdmin(data);
      toast.success("Account details updated");
    } catch (error) {
      toast.error(error.message);
      if (error.details) {
        setAccountErrors(Object.fromEntries(error.details.map((d) => [d.field, d.message])));
      }
    } finally {
      setSavingAccount(false);
    }
  }

  function validatePassword() {
    const next = {};
    if (!passwords.currentPassword) next.currentPassword = "Current password is required";

    if (!passwords.newPassword) next.newPassword = "New password is required";
    else if (passwords.newPassword.length < 8) next.newPassword = "Use at least 8 characters";
    else if (!/[A-Za-z]/.test(passwords.newPassword)) next.newPassword = "Include a letter";
    else if (!/\d/.test(passwords.newPassword)) next.newPassword = "Include a number";
    else if (passwords.newPassword === passwords.currentPassword) {
      next.newPassword = "Choose a password different from the current one";
    }

    if (passwords.confirmPassword !== passwords.newPassword) {
      next.confirmPassword = "Passwords do not match";
    }

    setPasswordErrors(next);
    return Object.keys(next).length === 0;
  }

  async function savePassword(event) {
    event.preventDefault();
    if (!validatePassword()) return;

    setSavingPassword(true);
    try {
      const { data } = await api.auth.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      // The API issues a fresh token so the session survives the change.
      if (data?.token) tokenStore.set(data.token);
      setPasswords(BLANK_PASSWORD);
      toast.success("Password changed successfully");
    } catch (error) {
      toast.error(error.message);
      if (error.message.toLowerCase().includes("current password")) {
        setPasswordErrors({ currentPassword: error.message });
      } else if (error.details) {
        setPasswordErrors(Object.fromEntries(error.details.map((d) => [d.field, d.message])));
      }
    } finally {
      setSavingPassword(false);
    }
  }

  const updatePassword = (field) => (event) => {
    const value = event.target.value;
    setPasswords((current) => ({ ...current, [field]: value }));
    setPasswordErrors((current) => ({ ...current, [field]: undefined }));
  };

  return (
    <>
      <PageHeader title="Settings" description="Manage your admin account and security." />

      <div className="grid grid-2">
        <Card title="Admin profile">
          <form onSubmit={saveAccount} noValidate style={{ display: "grid", gap: 14 }}>
            <Field label="Name" error={accountErrors.name} required>
              <input
                value={account.name}
                onChange={(event) => {
                  setAccount((current) => ({ ...current, name: event.target.value }));
                  setAccountErrors((current) => ({ ...current, name: undefined }));
                }}
              />
            </Field>

            <Field
              label="Login email"
              error={accountErrors.email}
              help="This is the email you sign in with."
              required
            >
              <input
                type="email"
                value={account.email}
                onChange={(event) => {
                  setAccount((current) => ({ ...current, email: event.target.value }));
                  setAccountErrors((current) => ({ ...current, email: undefined }));
                }}
              />
            </Field>

            {admin?.lastLoginAt && (
              <div className="alert alert-info">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Last signed in {formatDateTime(admin.lastLoginAt)}</span>
              </div>
            )}

            <div className="form-actions">
              <Button type="submit" icon={Save} loading={savingAccount}>
                Save details
              </Button>
            </div>
          </form>
        </Card>

        <Card
          title="Change password"
          action={
            <button
              type="button"
              className="badge"
              onClick={() => setShowPasswords((visible) => !visible)}
            >
              {showPasswords ? <EyeOff size={12} /> : <Eye size={12} />}
              {showPasswords ? "Hide" : "Show"}
            </button>
          }
        >
          <form onSubmit={savePassword} noValidate style={{ display: "grid", gap: 14 }}>
            <Field label="Current password" error={passwordErrors.currentPassword} required>
              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={updatePassword("currentPassword")}
              />
            </Field>

            <Field
              label="New password"
              error={passwordErrors.newPassword}
              help="At least 8 characters, including a letter and a number."
              required
            >
              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                value={passwords.newPassword}
                onChange={updatePassword("newPassword")}
              />
            </Field>

            <Field label="Confirm new password" error={passwordErrors.confirmPassword} required>
              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={updatePassword("confirmPassword")}
              />
            </Field>

            <div className="form-actions">
              <Button type="submit" icon={KeyRound} loading={savingPassword}>
                Update password
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card title="Session" className="grid" style={{ marginTop: 14 }}>
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <div>
            <b style={{ display: "block", fontSize: 13 }}>Sign out of the dashboard</b>
            <span style={{ color: "var(--muted)", fontSize: 12.5 }}>
              Your access token is removed from this browser.
            </span>
          </div>
          <Button variant="danger" icon={LogOut} onClick={() => setConfirmLogout(true)}>
            Logout
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out?"
        message="You will need to enter your email and password again to get back in."
        confirmLabel="Sign out"
        onConfirm={() => {
          setConfirmLogout(false);
          logout("You have been signed out");
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}
