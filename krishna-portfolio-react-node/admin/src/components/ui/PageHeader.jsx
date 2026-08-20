import React from "react";

export function PageHeader({ title, description, children }) {
  return (
    <div className="page-head">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
