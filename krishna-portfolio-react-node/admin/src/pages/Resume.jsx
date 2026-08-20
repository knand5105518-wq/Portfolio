import React, { useCallback, useEffect, useState } from "react";
import { FileText, Download, Trash2, Eye, EyeOff, RefreshCw } from "lucide-react";
import { api, fileUrl } from "../lib/api.js";
import { formatBytes, formatDateTime } from "../lib/format.js";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { FileDrop } from "../components/ui/FileDrop.jsx";
import { ConfirmDialog } from "../components/ui/Modal.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States.jsx";

export default function Resume() {
  const toast = useToast();

  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await api.resume.get();
      setResume(data);
      setStatus("ready");
    } catch (error) {
      setLoadError(error.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function upload(file) {
    if (file.type !== "application/pdf") {
      toast.error("The resume must be a PDF file");
      return;
    }

    setUploading(true);
    try {
      const { data } = await api.resume.upload(file);
      setResume(data);
      setPreview(false);
      toast.success(resume ? "Resume replaced" : "Resume uploaded");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.resume.remove();
      setResume(null);
      setPreview(false);
      toast.success("Resume deleted");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (status === "loading") return <LoadingState label="Loading resume…" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;

  return (
    <>
      <PageHeader
        title="Resume"
        description="Upload the PDF that visitors download from your portfolio."
      />

      <div style={{ display: "grid", gap: 14 }}>
        <Card title={resume ? "Current resume" : "No resume uploaded"}>
          {resume ? (
            <div style={{ display: "grid", gap: 14 }}>
              <div className="file-row">
                <span className="icon" aria-hidden="true">
                  <FileText size={19} />
                </span>
                <span className="meta">
                  <b>{resume.originalName}</b>
                  <span>
                    {formatBytes(resume.size)} · uploaded {formatDateTime(resume.uploadedAt)}
                  </span>
                </span>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={preview ? EyeOff : Eye}
                    onClick={() => setPreview((open) => !open)}
                  >
                    {preview ? "Hide preview" : "View"}
                  </Button>

                  <a href={api.resume.downloadUrl} download>
                    <Button variant="ghost" size="sm" icon={Download}>
                      Download
                    </Button>
                  </a>

                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => setConfirmDelete(true)}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              {preview && (
                <iframe
                  className="pdf-frame"
                  src={fileUrl(resume.url)}
                  title={`Preview of ${resume.originalName}`}
                />
              )}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No resume on file"
              description="Upload a PDF below to make it available on your portfolio."
            />
          )}
        </Card>

        <Card title={resume ? "Replace resume" : "Upload resume"}>
          <FileDrop
            accept="application/pdf"
            disabled={uploading}
            onFile={upload}
            label={
              uploading
                ? "Uploading…"
                : resume
                  ? "Click to upload a replacement, or drag a PDF here"
                  : "Click to upload, or drag a PDF here"
            }
            hint="PDF only · up to 5MB. Uploading a new file replaces the current one."
          />

          {resume && (
            <p style={{ color: "var(--faint)", fontSize: 11.5, marginBottom: 0 }}>
              <RefreshCw size={11} style={{ verticalAlign: -1 }} aria-hidden="true" /> The previous
              file is deleted from storage when a replacement is uploaded.
            </p>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete the resume?"
        message="The file will be removed from storage and visitors will no longer be able to download it."
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
