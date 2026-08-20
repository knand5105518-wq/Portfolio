import React, { useCallback, useEffect, useState } from "react";
import {
  Mail,
  MailOpen,
  Trash2,
  Search,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Reply,
} from "lucide-react";
import { api } from "../lib/api.js";
import { formatDateTime, relativeTime, initials } from "../lib/format.js";
import { useToast } from "../context/ToastContext.jsx";
import { useDashboardShell } from "../components/layout/DashboardLayout.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Button, IconButton } from "../components/ui/Button.jsx";
import { Modal, ConfirmDialog } from "../components/ui/Modal.jsx";
import { Card } from "../components/ui/Card.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States.jsx";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

export default function Messages() {
  const toast = useToast();
  const { refreshSummary } = useDashboardShell();

  const [messages, setMessages] = useState([]);
  const [meta, setMeta] = useState({ total: 0, unread: 0, page: 1, pages: 1 });
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [reading, setReading] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce so typing does not fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setStatus((current) => (current === "ready" ? "ready" : "loading"));
    try {
      const params = new URLSearchParams({ filter, page: String(page), limit: "15" });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const response = await api.messages.list(`?${params}`);
      setMessages(response.data);
      setMeta(response.meta);
      setStatus("ready");
    } catch (error) {
      setLoadError(error.message);
      setStatus("error");
    }
  }, [filter, page, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  async function setRead(message, isRead) {
    try {
      await api.messages.setRead(message._id, isRead);
      setMessages((current) =>
        current.map((item) => (item._id === message._id ? { ...item, isRead } : item))
      );
      setMeta((current) => ({
        ...current,
        unread: Math.max(0, current.unread + (isRead ? -1 : 1)),
      }));
      refreshSummary();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function openMessage(message) {
    setReading(message);
    if (!message.isRead) setRead(message, true);
  }

  async function markAllRead() {
    try {
      await api.messages.markAllRead();
      toast.success("All messages marked as read");
      refreshSummary();
      load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.messages.remove(pendingDelete._id);
      toast.success("Message deleted");
      setPendingDelete(null);
      setReading(null);
      refreshSummary();
      load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  if (status === "loading") return <LoadingState label="Loading messages…" />;
  if (status === "error") return <ErrorState message={loadError} onRetry={load} />;

  return (
    <>
      <PageHeader
        title="Messages"
        description={`${meta.total} total · ${meta.unread} unread`}
      >
        <Button variant="ghost" icon={CheckCheck} onClick={markAllRead} disabled={meta.unread === 0}>
          Mark all read
        </Button>
      </PageHeader>

      <div className="toolbar">
        <div className="search">
          <Search size={15} aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search name, email or message…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search messages"
          />
        </div>

        <div className="segmented" role="group" aria-label="Filter messages">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={filter === option.value ? "active" : ""}
              onClick={() => {
                setFilter(option.value);
                setPage(1);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <Card>
          <EmptyState
            icon={Mail}
            title={debouncedSearch ? "No messages match your search" : "No messages yet"}
            description={
              debouncedSearch
                ? "Try a different search term."
                : "Messages sent through the portfolio contact form appear here."
            }
          />
        </Card>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>From</th>
                  <th>Message</th>
                  <th>Received</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr
                    key={message._id}
                    className={`message-row ${message.isRead ? "" : "unread"}`}
                    onClick={() => openMessage(message)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span className="avatar" style={{ width: 34, height: 34 }}>
                          {initials(message.name)}
                        </span>
                        <span style={{ minWidth: 0 }}>
                          <span className="primary" style={{ display: "block" }}>
                            {message.name}
                            {!message.isRead && (
                              <span className="badge badge-accent" style={{ marginLeft: 8 }}>
                                New
                              </span>
                            )}
                          </span>
                          <span className="secondary">{message.email}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="preview">{message.message}</div>
                    </td>
                    <td>
                      <span className="secondary" title={formatDateTime(message.createdAt)}>
                        {relativeTime(message.createdAt)}
                      </span>
                    </td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className="row-actions">
                        <IconButton
                          icon={message.isRead ? Mail : MailOpen}
                          label={message.isRead ? "Mark as unread" : "Mark as read"}
                          onClick={() => setRead(message, !message.isRead)}
                        />
                        <IconButton
                          icon={Trash2}
                          label="Delete message"
                          danger
                          onClick={() => setPendingDelete(message)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta.pages > 1 && (
            <div className="pagination">
              <span>
                Page {meta.page} of {meta.pages}
              </span>
              <IconButton
                icon={ChevronLeft}
                label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              />
              <IconButton
                icon={ChevronRight}
                label="Next page"
                disabled={page >= meta.pages}
                onClick={() => setPage((current) => Math.min(meta.pages, current + 1))}
              />
            </div>
          )}
        </>
      )}

      <Modal
        open={reading !== null}
        title="Message"
        onClose={() => setReading(null)}
        footer={
          reading && (
            <>
              <Button
                variant="danger"
                icon={Trash2}
                onClick={() => setPendingDelete(reading)}
              >
                Delete
              </Button>
              <a href={`mailto:${reading.email}?subject=Re: your message`}>
                <Button icon={Reply}>Reply by email</Button>
              </a>
            </>
          )
        }
      >
        {reading && (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="avatar" style={{ width: 42, height: 42 }}>
                {initials(reading.name)}
              </span>
              <span>
                <b style={{ display: "block" }}>{reading.name}</b>
                <a
                  href={`mailto:${reading.email}`}
                  style={{ color: "var(--accent)", fontSize: 12.5 }}
                >
                  {reading.email}
                </a>
              </span>
            </div>

            <div style={{ fontSize: 11.5, color: "var(--faint)" }}>
              Received {formatDateTime(reading.createdAt)}
            </div>

            <p
              style={{
                margin: 0,
                padding: 14,
                borderRadius: 10,
                background: "var(--bg-soft)",
                border: "1px solid var(--border)",
                whiteSpace: "pre-wrap",
              }}
            >
              {reading.message}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this message?"
        message={
          pendingDelete
            ? `The message from ${pendingDelete.name} will be permanently removed.`
            : ""
        }
        loading={deleting}
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
