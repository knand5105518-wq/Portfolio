import React from "react";

export function Footer({ profile = {} }) {
  return (
    <footer>
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span>{profile.role}</span>
    </footer>
  );
}
