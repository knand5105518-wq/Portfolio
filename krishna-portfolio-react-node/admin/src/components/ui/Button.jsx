import React from "react";

const VARIANTS = { primary: "btn", ghost: "btn btn-ghost", danger: "btn btn-danger" };

export function Button({
  variant = "primary",
  size,
  block,
  loading = false,
  icon: Icon,
  children,
  className = "",
  disabled,
  ...rest
}) {
  const classes = [VARIANTS[variant], size === "sm" && "btn-sm", block && "btn-block", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={classes} disabled={disabled || loading} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : Icon && <Icon size={15} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, danger, className = "", ...rest }) {
  return (
    <button
      type="button"
      className={`btn btn-icon ${danger ? "danger" : ""} ${className}`}
      title={label}
      aria-label={label}
      {...rest}
    >
      <Icon size={15} aria-hidden="true" />
    </button>
  );
}
