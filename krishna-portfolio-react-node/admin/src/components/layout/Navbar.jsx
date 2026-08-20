import React from "react";
import { Link } from "react-router-dom";
import { Menu, Bell, ExternalLink } from "lucide-react";
import { initials } from "../../lib/format.js";
import { fileUrl } from "../../lib/api.js";

export function Navbar({ title, crumb, unread = 0, admin, photo, onToggleSidebar }) {
  return (
    <header className="navbar">
      <button
        type="button"
        className="icon-button hamburger"
        onClick={onToggleSidebar}
        aria-label="Toggle navigation"
        aria-controls="sidebar"
      >
        <Menu size={17} aria-hidden="true" />
      </button>

      <div>
        <span className="crumb">Admin / {crumb || title}</span>
        <h1>{title}</h1>
      </div>

      <div className="navbar-right">
        <a
          className="icon-button"
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the public portfolio"
          title="Open the public portfolio"
        >
          <ExternalLink size={16} aria-hidden="true" />
        </a>

        <Link
          to="/messages"
          className="icon-button"
          aria-label={unread ? `${unread} unread messages` : "Messages"}
          title={unread ? `${unread} unread messages` : "Messages"}
        >
          <Bell size={16} aria-hidden="true" />
          {unread > 0 && <span className="dot" />}
        </Link>

        <div className="navbar-user">
          <span className="avatar">
            {photo ? <img src={fileUrl(photo)} alt="" /> : initials(admin?.name || "A")}
          </span>
          <span className="who">
            <b>{admin?.name || "Admin"}</b>
            <span>{admin?.email}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
