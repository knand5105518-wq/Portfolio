import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  FolderKanban,
  Save,
  Github,
  Globe,
  Star,
  ImagePlus,
  Search,
} from "lucide-react";
import { api, fileUrl } from "../lib/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button, IconButton } from "../components/ui/Button.jsx";
import { Field, Switch } from "../components/ui/Field.jsx";
import { TagInput } from "../components/ui/TagInput.jsx";
import { Modal, ConfirmDialog } from "../components/ui/Modal.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States.jsx";

const BLANK = {
  name: "",
  description: "",
  technologies: [],
  githubUrl: "",
  liveUrl: "",
  featured: false,
};

function isUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function Projects() {
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await api.projects.list();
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

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((project) => {
      if (filter === "featured" && !project.featured) return false;
      if (!term) return true;
      return (
        project.name.toLowerCase().includes(term) ||
        project.description?.toLowerCase().includes(term) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(term))
      );
    });
  }, [items, search, filter]);

  function openCreate() {
    setForm(BLANK);
    setErrors({});
    setEditing({});
  }

  function openEdit(project) {
    setForm({
      name: project.name,
      description: project.description || "",
      technologies: project.technologies || [],
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
      featured: project.featured,
    });
    setErrors({});
    setEditing(project);
  }

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Project name is required";
    if (form.githubUrl && !isUrl(form.githubUrl)) next.githubUrl = "Enter a full URL (https://…)";
    if (form.liveUrl && !isUrl(form.liveUrl)) next.liveUrl = "Enter a full URL (https://…)";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim() };
      if (editing?._id) await api.projects.update(editing._id, payload);
      else await api.projects.create(payload);

      toast.success(editing?._id ? "Project updated" : "Project added");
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

  async function uploadImage(project, file) {
    setUploadingId(project._id);
    try {
      const { data } = await api.projects.uploadImage(project._id, file);
      setItems((current) => current.map((item) => (item._id === data._id ? data : item)));
      toast.success("Project image updated");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploadingId(null);
    }
  }

  async function toggleFeatured(project) {
    // Optimistic: flip immediately, roll back if the request fails.
    setItems((current) =>
      current.map((item) =>
        item._id === project._id ? { ...item, featured: !item.featured } : item
      )
    );
    try {
      await api.projects.update(project._id, { featured: !project.featured });
    } catch (error) {
      toast.error(error.message);
      setItems((current) =>
        current.map((item) => (item._id === project._id ? project : item))
      );
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.projects.remove(pendingDelete._id);
      toast.success("Project deleted");
      setPendingDelete(null);
      load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  if (status === "loading") return <LoadingState label="Loading projects…" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;

  return (
    <>
      <PageHeader
        title="Projects"
        description={`${items.length} project${items.length === 1 ? "" : "s"} · ${
          items.filter((p) => p.featured).length
        } featured`}
      >
        <Button icon={Plus} onClick={openCreate}>
          Add project
        </Button>
      </PageHeader>

      <div className="toolbar">
        <div className="search">
          <Search size={15} aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search projects…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search projects"
          />
        </div>

        <div className="segmented" role="group" aria-label="Filter projects">
          {["all", "featured"].map((option) => (
            <button
              key={option}
              type="button"
              className={filter === option ? "active" : ""}
              onClick={() => setFilter(option)}
            >
              {option === "all" ? "All" : "Featured"}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderKanban}
            title={items.length === 0 ? "No projects yet" : "No projects match your search"}
            description={
              items.length === 0
                ? "Add your first project to showcase it on the portfolio."
                : "Try a different search term or clear the filter."
            }
            action={
              items.length === 0 ? (
                <Button icon={Plus} onClick={openCreate}>
                  Add project
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <div className="grid grid-3">
          {visible.map((project) => (
            <article className="card project-card" key={project._id}>
              <div className="project-thumb">
                {project.image ? (
                  <img src={fileUrl(project.image)} alt={`${project.name} preview`} />
                ) : (
                  <FolderKanban size={26} aria-hidden="true" />
                )}
                {project.featured && (
                  <span className="badge badge-accent featured-pin">
                    <Star size={11} aria-hidden="true" /> Featured
                  </span>
                )}
              </div>

              <div className="project-body">
                <h4>{project.name}</h4>
                {project.description && <p>{project.description}</p>}

                {project.technologies?.length > 0 && (
                  <div className="chips">
                    {project.technologies.slice(0, 5).map((tech) => (
                      <span className="chip" key={tech}>
                        {tech}
                      </span>
                    ))}
                    {project.technologies.length > 5 && (
                      <span className="chip">+{project.technologies.length - 5}</span>
                    )}
                  </div>
                )}

                {(project.githubUrl || project.liveUrl) && (
                  <div className="project-links">
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github size={13} aria-hidden="true" /> Code
                      </a>
                    )}
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        <Globe size={13} aria-hidden="true" /> Live
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="project-foot">
                <label
                  className="btn btn-icon"
                  title="Upload image"
                  style={{ cursor: uploadingId === project._id ? "wait" : "pointer" }}
                >
                  {uploadingId === project._id ? (
                    <span className="spinner" aria-hidden="true" />
                  ) : (
                    <ImagePlus size={15} aria-hidden="true" />
                  )}
                  <span className="sr-only">Upload image for {project.name}</span>
                  <input
                    type="file"
                    className="sr-only"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    disabled={uploadingId === project._id}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) uploadImage(project, file);
                      event.target.value = "";
                    }}
                  />
                </label>

                <IconButton
                  icon={Star}
                  label={project.featured ? "Remove from featured" : "Mark as featured"}
                  onClick={() => toggleFeatured(project)}
                  style={project.featured ? { color: "var(--accent)" } : undefined}
                />

                <span className="spacer" />

                <IconButton icon={Pencil} label="Edit project" onClick={() => openEdit(project)} />
                <IconButton
                  icon={Trash2}
                  label="Delete project"
                  danger
                  onClick={() => setPendingDelete(project)}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={editing !== null}
        title={editing?._id ? "Edit project" : "Add project"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="project-form" icon={Save} loading={saving}>
              {editing?._id ? "Save changes" : "Add project"}
            </Button>
          </>
        }
      >
        <form id="project-form" onSubmit={submit} noValidate>
          <div className="form-grid">
            <Field label="Project name" className="span-2" error={errors.name} required>
              <input
                value={form.name}
                onChange={update("name")}
                placeholder="Spotify Clone"
                autoFocus
              />
            </Field>

            <Field label="Description" className="span-2" error={errors.description}>
              <textarea
                value={form.description}
                onChange={update("description")}
                placeholder="What the project does and what you built"
              />
            </Field>

            <Field label="GitHub URL" error={errors.githubUrl}>
              <input
                value={form.githubUrl}
                onChange={update("githubUrl")}
                placeholder="https://github.com/…"
              />
            </Field>

            <Field label="Live URL" error={errors.liveUrl}>
              <input
                value={form.liveUrl}
                onChange={update("liveUrl")}
                placeholder="https://example.com"
              />
            </Field>

            <Field label="Technologies" className="span-2">
              <TagInput
                value={form.technologies}
                onChange={(technologies) => setForm((current) => ({ ...current, technologies }))}
                placeholder="React.js, Node.js, MongoDB"
              />
            </Field>

            <div className="span-2">
              <Switch
                checked={form.featured}
                onChange={(featured) => setForm((current) => ({ ...current, featured }))}
                label="Feature this project"
                description="Featured projects appear first"
              />
            </div>

            {editing?._id && (
              <p className="help span-2" style={{ fontSize: 11.5, color: "var(--faint)", margin: 0 }}>
                Use the image button on the project card to upload or replace its artwork.
              </p>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this project?"
        message={
          pendingDelete
            ? `“${pendingDelete.name}” and its uploaded image will be permanently removed.`
            : ""
        }
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
