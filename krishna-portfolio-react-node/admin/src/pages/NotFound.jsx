import React from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "../components/ui/Button.jsx";

export default function NotFound() {
  return (
    <div className="center-state" style={{ minHeight: "100vh", textAlign: "center", padding: 20 }}>
      <span className="empty">
        <span className="icon" aria-hidden="true">
          <Compass size={22} />
        </span>
        <h4 style={{ fontSize: 20 }}>Page not found</h4>
        <p>That dashboard page does not exist.</p>
      </span>
      <Link to="/">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}
