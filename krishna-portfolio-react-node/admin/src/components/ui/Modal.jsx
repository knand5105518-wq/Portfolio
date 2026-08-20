import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, AlertTriangle } from "lucide-react";
import { Button, IconButton } from "./Button.jsx";

export function Modal({ open, title, onClose, children, footer, size }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);

    // Stop the page behind the dialog from scrolling while it is open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className={`modal ${size === "sm" ? "sm" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={panelRef}
      >
        <header>
          <h3>{title}</h3>
          <IconButton icon={X} label="Close dialog" onClick={onClose} />
        </header>
        <div className="body">{children}</div>
        {footer && <div className="foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Delete",
  loading,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", gap: 13 }}>
        <span className="confirm-icon" aria-hidden="true">
          <AlertTriangle size={19} />
        </span>
        <p style={{ margin: 0, color: "var(--muted)" }}>{message}</p>
      </div>
    </Modal>
  );
}
