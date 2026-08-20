import React from "react";
import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";
import { NAV_ITEMS } from "./navItems.js";

export function Sidebar({ open, unread = 0, onNavigate, onLogout }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`} id="sidebar">
      <div className="sidebar-brand">
        <span className="mark" aria-hidden="true">
          KN
        </span>
        <span>
          <strong>Krishna Nand</strong>
          <span>Portfolio Admin</span>
        </span>
      </div>

      <nav aria-label="Dashboard sections" style={{ display: "grid", gap: 3 }}>
        <span className="sidebar-label">Manage</span>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <item.icon size={17} aria-hidden="true" />
            {item.label}
            {item.badge === "unread" && unread > 0 && (
              <span className="count">{unread > 99 ? "99+" : unread}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <button type="button" className="nav-link nav-logout" onClick={onLogout}>
        <LogOut size={17} aria-hidden="true" />
        Logout
      </button>
    </aside>
  );
}
