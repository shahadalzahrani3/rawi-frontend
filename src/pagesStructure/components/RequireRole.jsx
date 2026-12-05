import { Navigate } from "react-router-dom";

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem("rawiDemoUser") || "null");
  } catch {
    return null;
  }
}

function RequireRole({ role, children }) {
  const session = readSession();

  if (!session || session.role !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RequireRole;