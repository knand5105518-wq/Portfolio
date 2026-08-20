import React from "react";

export function Card({ title, icon: Icon, action, children, className = "", ...rest }) {
  return (
    <section className={`card ${className}`} {...rest}>
      {(title || action) && (
        <div className="card-head">
          {Icon && (
            <span className="stat-icon icon" aria-hidden="true">
              <Icon size={16} />
            </span>
          )}
          {title && <h3>{title}</h3>}
          {action && <div className="spacer">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
