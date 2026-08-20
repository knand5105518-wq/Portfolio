import React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "./Button.jsx";

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty">
      {Icon && (
        <span className="icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      )}
      <h4>{title}</h4>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ label = "Loading…" }) {
  return (
    <div className="center-state">
      <span className="spinner lg" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="center-state">
      <span className="confirm-icon" aria-hidden="true">
        <AlertCircle size={19} />
      </span>
      <span>{message}</span>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
