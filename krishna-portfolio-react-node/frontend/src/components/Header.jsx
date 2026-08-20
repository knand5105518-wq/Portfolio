import React, { useEffect, useState } from "react";
import { navItems } from "../data";
import { initials, shortName } from "../lib/present";
import { useActiveSection } from "../hooks/useActiveSection";

export function Header({ theme, onToggleTheme, profile = {}, resumeUrl, ready }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(navItems, ready);

  // Close the mobile menu on Escape so keyboard users are never trapped.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header>
      <a className="brand" href="#home">
        <b aria-hidden="true">{initials(profile.name)}</b> {shortName(profile.name)}
      </a>

      <div className="header-actions">
        <button
          className="icon-btn"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>
        <button
          className="menu"
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="primary-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      <nav id="primary-nav" className={open ? "open" : ""} aria-label="Primary">
        {navItems.map((item) => (
          <a
            key={item}
            href={`#${item}`}
            className={active === item ? "active" : ""}
            aria-current={active === item ? "true" : undefined}
            onClick={() => setOpen(false)}
          >
            {item[0].toUpperCase() + item.slice(1)}
          </a>
        ))}
        <a className="resume" href={resumeUrl} target="_blank" rel="noopener noreferrer">
          Resume ↗
        </a>
      </nav>
    </header>
  );
}
