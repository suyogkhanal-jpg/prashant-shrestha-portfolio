import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

function AdminAuthStatus({ error, retry }) {
  return (
    <main className="admin-state" role="alert">
      <p className="admin-eyebrow">Admin access</p>
      <h1>Dashboard access is unavailable.</h1>
      <p>{error}</p>
      <div className="admin-actions">
        <button
          className="admin-button admin-button-primary"
          type="button"
          onClick={retry}
        >
          Retry verification
        </button>
        <Link className="admin-link" to="/admin/login">
          Return to sign-in
        </Link>
        <Link className="admin-link" to="/">
          Return to portfolio
        </Link>
      </div>
    </main>
  );
}

export default function RequireAdmin({ children }) {
  const { status, error, retry } = useAuth();

  if (status === "authorized") {
    return children;
  }

  if (status === "signed-out" || status === "unauthorized") {
    return <Navigate to="/admin/login" replace />;
  }

  if (status === "error") {
    return <AdminAuthStatus error={error} retry={retry} />;
  }

  return (
    <main className="admin-state" aria-live="polite" aria-busy="true">
      <p className="admin-eyebrow">Verifying access</p>
      <h1>Checking administrator permissions</h1>
      <p>Your dashboard is available only to an authorized account.</p>
    </main>
  );
}
