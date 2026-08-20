import React, { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { Sidebar } from "./Sidebar.jsx";
import { Navbar } from "./Navbar.jsx";
import { NAV_ITEMS } from "./navItems.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { api } from "../../lib/api.js";

const TITLES = Object.fromEntries(NAV_ITEMS.map((item) => [item.to, item.label]));

export function DashboardLayout() {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [summary, setSummary] = useState({ unread: 0, photo: "" });

  // Sidebar badge and navbar avatar come from one lightweight stats call that
  // pages can re-trigger after they change something.
  const refreshSummary = useCallback(async () => {
    try {
      const { data } = await api.dashboard.stats();
      setSummary({ unread: data.totals.unreadMessages, photo: data.profile.photo });
    } catch {
      /* a failed badge refresh should never interrupt the page */
    }
  }, []);

  // Re-read on every navigation so the unread badge cannot go stale while a
  // message arrives from the public contact form.
  useEffect(() => {
    refreshSummary();
  }, [refreshSummary, location.pathname]);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const title = TITLES[location.pathname] || "Dashboard";

  return (
    <div className="shell">
      <Sidebar
        open={sidebarOpen}
        unread={summary.unread}
        onNavigate={() => setSidebarOpen(false)}
        onLogout={() => {
          logout();
          toast.success("Signed out");
        }}
      />

      {sidebarOpen && (
        <div className="scrim" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <div className="main">
        <Navbar
          title={title}
          unread={summary.unread}
          admin={admin}
          photo={summary.photo}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
        <main className="page" key={location.pathname}>
          <Outlet context={{ refreshSummary }} />
        </main>
      </div>
    </div>
  );
}

/** Lets any page ask the shell to re-read the unread count / avatar. */
export function useDashboardShell() {
  return useOutletContext() || { refreshSummary: () => {} };
}
