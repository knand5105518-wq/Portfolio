import React, { useId } from "react";

export function Field({ label, error, help, required, className = "", children }) {
  const id = useId();

  // Clone so the caller writes <Field><input/></Field> and still gets a wired
  // up label, aria-invalid and error description.
  const control = React.isValidElement(children)
    ? React.cloneElement(children, {
        id: children.props.id || id,
        "aria-invalid": error ? "true" : undefined,
        "aria-describedby": error ? `${id}-error` : help ? `${id}-help` : undefined,
        required: children.props.required ?? required,
      })
    : children;

  return (
    <div className={`field ${error ? "invalid" : ""} ${className}`}>
      {label && (
        <label htmlFor={control?.props?.id || id}>
          {label} {required && <span className="req">*</span>}
        </label>
      )}
      {control}
      {error && (
        <span className="error" id={`${id}-error`}>
          {error}
        </span>
      )}
      {!error && help && (
        <span className="help" id={`${id}-help`}>
          {help}
        </span>
      )}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="track" aria-hidden="true" />
      <span>
        {label}
        {description && <span className="switch-text"> · {description}</span>}
      </span>
    </label>
  );
}
