import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Wrench, Save } from "lucide-react";
import { api } from "../lib/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Field } from "../components/ui/Field.jsx";
import { Modal, ConfirmDialog } from "../components/ui/Modal.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States.jsx";

const CATEGORIES = ["Frontend", "Backend", "Database", "Programming", "Tools"];
const BLANK = { name: "", category: "Frontend", level: 80 };

export default function Skills() {
  const toast = useToast();

  const [grouped, setGrouped] = useState({});
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await api.skills.list();
      setGrouped(response.grouped || {});
      setTotal(response.count || 0);
      setStatus("ready");
    } catch (error) {
      setLoadError(error.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate(category = "Frontend") {
    setForm({ ...BLANK, category });
    setErrors({});
    setEditing({});
  }

  function openEdit(skill) {
    setForm({ name: skill.name, category: skill.category, level: skill.level });
    setErrors({});
    setEditing(skill);
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Skill name is required";
    if (!CATEGORIES.includes(form.category)) next.category = "Choose a category";

    const level = Number(form.level);
    if (!Number.isInteger(level) || level < 1 || level > 100) {
      next.level = "Level must be a whole number between 1 and 100";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        level: Number(form.level),
      };

      if (editing?._id) await api.skills.update(editing._id, payload);
      else await api.skills.create(payload);

      toast.success(editing?._id ? "Skill updated" : "Skill added");
      setEditing(null);
      load();
    } catch (error) {
      // A duplicate name+category comes back as a 409 from the unique index.
      if (error.status === 409) setErrors({ name: "This skill already exists in that category" });
      else if (error.details) {
        setErrors(Object.fromEntries(error.details.map((d) => [d.field, d.message])));
      }
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.skills.remove(pendingDelete._id);
      toast.success("Skill deleted");
      setPendingDelete(null);
      load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  if (status === "loading") return <LoadingState label="Loading skills…" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;

  return (
    <>
      <PageHeader
        title="Skills"
        description={`${total} skill${total === 1 ? "" : "s"} across ${CATEGORIES.length} categories`}
      >
        <Button icon={Plus} onClick={() => openCreate()}>
          Add skill
        </Button>
      </PageHeader>

      {total === 0 ? (
        <Card>
          <EmptyState
            icon={Wrench}
            title="No skills yet"
            description="Add the technologies you work with, grouped by category."
            action={
              <Button icon={Plus} onClick={() => openCreate()}>
                Add skill
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-2">
          {CATEGORIES.map((category) => {
            const skills = grouped[category] || [];
            return (
              <Card
                key={category}
                title={category}
                action={
                  <Button variant="ghost" size="sm" icon={Plus} onClick={() => openCreate(category)}>
                    Add
                  </Button>
                }
              >
                {skills.length === 0 ? (
                  <p style={{ color: "var(--faint)", fontSize: 12.5, margin: 0 }}>
                    No skills in this category yet.
                  </p>
                ) : (
                  <div className="chips">
                    {skills.map((skill) => (
                      <span className="skill-pill" key={skill._id}>
                        {skill.name}
                        <span className="lvl">{skill.level}%</span>
                        <span className="acts">
                          <button
                            type="button"
                            onClick={() => openEdit(skill)}
                            aria-label={`Edit ${skill.name}`}
                            title="Edit"
                          >
                            <Pencil size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => setPendingDelete(skill)}
                            aria-label={`Delete ${skill.name}`}
                            title="Delete"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={editing !== null}
        title={editing?._id ? "Edit skill" : "Add skill"}
        onClose={() => setEditing(null)}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="skill-form" icon={Save} loading={saving}>
              {editing?._id ? "Save changes" : "Add skill"}
            </Button>
          </>
        }
      >
        <form id="skill-form" onSubmit={submit} noValidate style={{ display: "grid", gap: 14 }}>
          <Field label="Skill name" error={errors.name} required>
            <input
              value={form.name}
              onChange={(event) => {
                setForm((current) => ({ ...current, name: event.target.value }));
                setErrors((current) => ({ ...current, name: undefined }));
              }}
              placeholder="React.js"
              autoFocus
            />
          </Field>

          <Field label="Category" error={errors.category} required>
            <select
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label={`Proficiency — ${form.level}%`}
            error={errors.level}
            help="Shown as a progress bar on the portfolio."
          >
            <input
              type="range"
              min="1"
              max="100"
              value={form.level}
              onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))}
            />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this skill?"
        message={pendingDelete ? `“${pendingDelete.name}” will be permanently removed.` : ""}
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
