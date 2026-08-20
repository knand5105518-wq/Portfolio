import React from "react";

/** Shown while the portfolio content is being fetched from the API. */
export function PageLoading() {
  return (
    <div className="page-state" role="status" aria-live="polite">
      <span className="page-spinner" aria-hidden="true" />
      <p>Loading portfolio…</p>
    </div>
  );
}

/** Shown when the required API calls fail — usually a backend that is not running. */
export function PageError({ message, onRetry }) {
  return (
    <div className="page-state" role="alert">
      <span className="page-state-icon" aria-hidden="true">
        !
      </span>
      <h2>Portfolio unavailable</h2>
      <p>{message}</p>
      <button className="btn" type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
