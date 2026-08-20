import React from "react";

export function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <article className="card stat">
      <div className="top">
        <span className="label">{label}</span>
        {Icon && (
          <span className="icon" aria-hidden="true">
            <Icon size={17} />
          </span>
        )}
      </div>
      <div className="value">{value}</div>
      {hint && <div className="hint">{hint}</div>}
    </article>
  );
}
