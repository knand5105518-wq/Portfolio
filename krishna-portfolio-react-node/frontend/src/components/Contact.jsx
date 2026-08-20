import React, { useState } from "react";

// In dev this resolves to the Vite proxy (same origin); set VITE_API_URL to the
// deployed API origin for production builds.
const API_BASE = import.meta.env.VITE_API_URL ?? "";
const EMPTY_FORM = { name: "", email: "", message: "" };

export function Contact({ profile = {} }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setStatus({ state: "sending", message: "Sending your message…" });

    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      // Surface whatever the API actually said instead of a generic failure.
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
      }

      setStatus({ state: "sent", message: data.message || "Message sent." });
      setForm(EMPTY_FORM);
    } catch (error) {
      const offline =
        error instanceof TypeError
          ? "Could not reach the API. Start the Node.js backend on port 5000 and try again."
          : error.message;
      setStatus({ state: "error", message: offline });
    }
  }

  const sending = status.state === "sending";

  return (
    <section id="contact" className="section contact reveal">
      <small>06</small>
      <h2>
        Let's build something <em>useful.</em>
      </h2>
      <p className="muted">
        Have a project, opportunity or development role in mind? Let's connect.
      </p>

      <form onSubmit={submit} noValidate={false}>
        <label className="sr-only" htmlFor="contact-name">
          Your name
        </label>
        <input
          id="contact-name"
          name="name"
          required
          autoComplete="name"
          maxLength={80}
          placeholder="Your name"
          value={form.name}
          onChange={update("name")}
        />

        <label className="sr-only" htmlFor="contact-email">
          Your email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={160}
          placeholder="Your email"
          value={form.email}
          onChange={update("email")}
        />

        <label className="sr-only" htmlFor="contact-message">
          Your message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          maxLength={2000}
          placeholder="Your message"
          value={form.message}
          onChange={update("message")}
        />

        <button className="btn" type="submit" disabled={sending}>
          {sending ? "Sending…" : "Send Message →"}
        </button>
      </form>

      <p className={`form-status ${status.state}`} role="status" aria-live="polite">
        {status.message}
      </p>

      <div className="social">
        {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
        {profile.phone && (
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
        )}
      </div>
    </section>
  );
}
