import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Briefcase, Save } from "lucide-react";
import { api } from "../lib/api.js";
import { dateRange, toDateInput } from "../lib/format.js";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button, IconButton } from "../components/ui/Button.jsx";
import { Field, Switch } from "../components/ui/Field.jsx";
import { TagInput } from "../components/ui/TagInput.jsx";
import { Modal, ConfirmDialog } from "../components/ui/Modal.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States.jsx";

const BLANK = {
  company: "",
  position: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
  technologies: [],
};

export default function Experience() {
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");

  const [editing, setEditing] = useState(null); // null | {} for create | doc for edit
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await api.experience.list();
      setItems(data);
      setStatus("ready");
    } catch (error) {
      setLoadError(error.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setForm(BLANK);
    setErrors({});
    setEditing({});
  }

  function openEdit(item) {
    setForm({
      company: item.company,
      position: item.position,
      startDate: toDateInput(item.startDate),
      endDate: toDateInput(item.endDate),
      isCurrent: item.isCurrent,
      description: item.description || "",
      technologies: item.technologies || [],
    });
    setErrors({});
    setEditing(item);
  }

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  function validate() {
    const next = {};
    if (!form.company.trim()) next.company = "Company is required";
    if (!form.position.trim()) next.position = "Position is required";
    if (!form.startDate) next.startDate = "Start date is required";

    if (!form.isCurrent) {
      if (!form.endDate) next.endDate = "End date is required for a previous role";
      else if (form.startDate && form.endDate < form.startDate) {
        next.endDate = "End date must be after the start date";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      company: form.company.trim(),
      position: form.position.trim(),
      // A current role has no end date at all.
      endDate: form.isCurrent ? null : form.endDate,
    };

    setSaving(true);
    try {
      if (editing?._id) await api.experience.update(editing._id, payload);
      else await api.experience.create(payload);

      toast.success(editing?._id ? "Experience updated" : "Experience added");
      setEditing(null);
      load();
    } catch (error) {
      toast.error(error.message);
      if (error.details) {
        setErrors(Object.fromEntries(error.details.map((d) => [d.field, d.message])));
      }
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.experience.remove(pendingDelete._id);
      toast.success("Experience deleted");
      setPendingDelete(null);
      load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  if (status === "loading") return <LoadingState label="Loading experience…" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;

  return (
    <>
      <PageHeader title="Experience" description="Roles and internships shown on your timeline.">
        <Button icon={Plus} onClick={openCreate}>
          Add experience
        </Button>
      </PageHeader>

      <Card>
        {items.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No experience yet"
            description="Add your first role to build the timeline on your portfolio."
            action={
              <Button icon={Plus} onClick={openCreate}>
                Add experience
              </Button>
            }
          />
        ) : (
          <div>
            {items.map((item, index) => (
              <div className="timeline-item" key={item._id}>
                <div className="timeline-rail" aria-hidden="true">
                  <span className={`dot ${item.isCurrent ? "current" : ""}`} />
                  {index < items.length - 1 && <span className="line" />}
                </div>

                <div className="timeline-body">
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}
                      >
                        <h4 style={{ fontSize: 15 }}>{item.position}</h4>
                        <span className={`badge ${item.isCurrent ? "badge-accent" : ""}`}>
                          {item.isCurrent ? "Current" : "Previous"}
                        </span>
                      </div>
                      <div style={{ color: "var(--muted)", fontSize: 13 }}>{item.company}</div>
                      <div style={{ color: "var(--faint)", fontSize: 11.5, marginTop: 2 }}>
                        {dateRange(item.startDate, item.endDate, item.isCurrent)}
                      </div>
                    </div>

                    <div className="row-actions">
                      <IconButton icon={Pencil} label="Edit" onClick={() => openEdit(item)} />
                      <IconButton
                        icon={Trash2}
                        label="Delete"
                        danger
                        onClick={() => setPendingDelete(item)}
                      />
                    </div>
                  </div>

                  {item.description && (
                    <p style={{ color: "var(--muted)", fontSize: 13, margin: "9px 0 0" }}>
                      {item.description}
                    </p>
                  )}

                  {item.technologies?.length > 0 && (
                    <div className="chips" style={{ marginTop: 9 }}>
                      {item.technologies.map((tech) => (
                        <span className="chip" key={tech}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={editing !== null}
        title={editing?._id ? "Edit experience" : "Add experience"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="experience-form" icon={Save} loading={saving}>
              {editing?._id ? "Save changes" : "Add experience"}
            </Button>
          </>
        }
      >
        <form id="experience-form" onSubmit={submit} noValidate>
          <div className="form-grid">
            <Field label="Company" error={errors.company} required>
              <input
                value={form.company}
                onChange={update("company")}
                placeholder="Datasoft Technology"
                autoFocus
              />
            </Field>

            <Field label="Position" error={errors.position} required>
              <input
                value={form.position}
                onChange={update("position")}
                placeholder="Software Developer"
              />
            </Field>

            <Field label="Start date" error={errors.startDate} required>
              <input type="date" value={form.startDate} onChange={update("startDate")} />
            </Field>

            <Field
              label="End date"
              error={errors.endDate}
              help={form.isCurrent ? "Not needed for a current role" : undefined}
            >
              <input
                type="date"
                value={form.endDate}
                onChange={update("endDate")}
                disabled={form.isCurrent}
              />
            </Field>

            <div className="span-2">
              <Switch
                checked={form.isCurrent}
                onChange={(checked) =>
                  setForm((current) => ({
                    ...current,
                    isCurrent: checked,
                    endDate: checked ? "" : current.endDate,
                  }))
                }
                label="I currently work here"
              />
            </div>

            <Field label="Description" className="span-2" error={errors.description}>
              <textarea
                value={form.description}
                onChange={update("description")}
                placeholder="What you worked on in this role"
              />
            </Field>

            <Field label="Technologies" className="span-2">
              <TagInput
                value={form.technologies}
                onChange={(technologies) => setForm((current) => ({ ...current, technologies }))}
                placeholder="Node.js, Express, REST APIs"
              />
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this experience?"
        message={
          pendingDelete
            ? `“${pendingDelete.position} at ${pendingDelete.company}” will be permanently removed.`
            : ""
        }
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
