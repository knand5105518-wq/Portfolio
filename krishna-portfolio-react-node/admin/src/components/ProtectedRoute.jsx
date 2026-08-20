import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { LoadingState } from "./ui/States.jsx";

export function ProtectedRoute({ children }) {
  const { status } = useAuth();
  const location = useLocation();

  // Wait for the stored token to be validated before deciding.
  if (status === "loading") return <LoadingState label="Checking your session…" />;

  if (status !== "authed") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
