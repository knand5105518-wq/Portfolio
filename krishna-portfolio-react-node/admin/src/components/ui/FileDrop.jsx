import React, { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

/** Click-or-drop file picker. The parent handles the actual upload. */
export function FileDrop({ accept, hint, label = "Click to upload or drag a file here", onFile, disabled }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const handle = (file) => {
    if (file && !disabled) onFile(file);
  };

  return (
    <div
      className={`dropzone ${over ? "over" : ""}`}
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          !disabled && inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handle(e.dataTransfer.files?.[0]);
      }}
    >
      <span className="icon" aria-hidden="true">
        <UploadCloud size={20} />
      </span>
      <strong>{label}</strong>
      {hint && <small>{hint}</small>}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          handle(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
