import React, { useCallback, useEffect, useState } from "react";
import { Save, Upload, Trash2, User } from "lucide-react";
import { api, fileUrl } from "../lib/api.js";
import { initials } from "../lib/format.js";
import { useToast } from "../context/ToastContext.jsx";
import { useDashboardShell } from "../components/layout/DashboardLayout.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Field } from "../components/ui/Field.jsx";
import { Button } from "../components/ui/Button.jsx";
import { ConfirmDialog } from "../components/ui/Modal.jsx";
import { ErrorState, LoadingState } from "../components/ui/States.jsx";

const EMPTY = {
  name: "",
  role: "",
  about: "",
  location: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  photo: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function Profile() {
  const toast = useToast();
  const { refreshSummary } = useDashboardShell();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await api.profile.get();
      setForm({ ...EMPTY, ...data });
      setStatus("ready");
    } catch (error) {
      setLoadError(error.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    else if (form.name.trim().length < 2) next.name = "Name must be at least 2 characters";

    if (form.email && !EMAIL_PATTERN.test(form.email)) next.email = "Enter a valid email address";
    if (form.linkedin && !isUrl(form.linkedin)) next.linkedin = "Enter a full URL (https://…)";
    if (form.github && !isUrl(form.github)) next.github = "Enter a full URL (https://…)";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function save(event) {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const { photo, ...payload } = form;
      const { data } = await api.profile.update(payload);
      setForm({ ...EMPTY, ...data });
      toast.success("Profile saved");
    } catch (error) {
      toast.error(error.message);
      if (error.details) {
        setErrors(Object.fromEntries(error.details.map((d) => [d.field, d.message])));
      }
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(file) {
    setUploading(true);
    try {
      const { data } = await api.profile.uploadPhoto(file);
      setForm((current) => ({ ...current, photo: data.photo }));
      refreshSummary();
      toast.success("Photo updated");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto() {
    try {
      await api.profile.deletePhoto();
      setForm((current) => ({ ...current, photo: "" }));
      refreshSummary();
      toast.success("Photo removed");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setConfirmRemove(false);
    }
  }

  if (status === "loading") return <LoadingState label="Loading profile…" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;

  return (
    <>
      <PageHeader
        title="Profile"
        description="These details power the hero, about and contact sections of your portfolio."
      />

      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1fr)", gap: 14 }}>
        <Card title="Profile photo">
          <div className="photo-row">
            <span className="avatar avatar-lg">
              {form.photo ? (
                <img src={fileUrl(form.photo)} alt="Current profile" />
              ) : (
                initials(form.name) || <User size={26} />
              )}
            </span>

            <div style={{ display: "grid", gap: 8 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <label className="btn btn-ghost" style={{ cursor: uploading ? "wait" : "pointer" }}>
                  <Upload size={15} aria-hidden="true" />
                  {uploading ? "Uploading…" : form.photo ? "Replace photo" : "Upload photo"}
                  <input
                    type="file"
                    className="sr-only"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    disabled={uploading}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) uploadPhoto(file);
                      event.target.value = "";
                    }}
                  />
                </label>

                {form.photo && (
                  <Button variant="danger" icon={Trash2} onClick={() => setConfirmRemove(true)}>
                    Remove
                  </Button>
                )}
              </div>
              <span className="help" style={{ fontSize: 11.5, color: "var(--faint)" }}>
                PNG, JPEG, WebP or AVIF · up to 5MB. A square image works best.
              </span>
            </div>
          </div>
        </Card>

        <Card title="Personal details">
          <form onSubmit={save} noValidate>
            <div className="form-grid">
              <Field label="Name" error={errors.name} required>
                <input value={form.name} onChange={update("name")} placeholder="Your full name" />
              </Field>

              <Field label="Role" error={errors.role}>
                <input
                  value={form.role}
                  onChange={update("role")}
                  placeholder="Software Developer | MERN Stack"
                />
              </Field>

              <Field label="About" className="span-2" error={errors.about}>
                <textarea
                  value={form.about}
                  onChange={update("about")}
                  placeholder="A short introduction shown in the about section"
                />
              </Field>

              <Field label="Location" error={errors.location}>
                <input
                  value={form.location}
                  onChange={update("location")}
                  placeholder="Ghaziabad, India"
                />
              </Field>

              <Field label="Email" error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@example.com"
                />
              </Field>

              <Field label="Phone" error={errors.phone}>
                <input value={form.phone} onChange={update("phone")} placeholder="+91 00000 00000" />
              </Field>

              <Field label="LinkedIn" error={errors.linkedin}>
                <input
                  value={form.linkedin}
                  onChange={update("linkedin")}
                  placeholder="https://www.linkedin.com/in/…"
                />
              </Field>

              <Field label="GitHub" className="span-2" error={errors.github}>
                <input
                  value={form.github}
                  onChange={update("github")}
                  placeholder="https://github.com/…"
                />
              </Field>
            </div>

            <div className="form-actions">
              <Button type="submit" icon={Save} loading={saving}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Remove profile photo?"
        message="The photo will be deleted from storage. You can upload a new one at any time."
        confirmLabel="Remove photo"
        onConfirm={removePhoto}
        onCancel={() => setConfirmRemove(false)}
      />
    </>
  );
}
