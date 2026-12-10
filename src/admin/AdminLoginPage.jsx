import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { signInAdmin, signOutAdmin } from "../services/authService.js";

function AuthSetupError({ error, retry, user }) {
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setSignOutError("");
    setIsSigningOut(true);

    try {
      await signOutAdmin();
    } catch (signOutFailure) {
      setSignOutError(
        signOutFailure instanceof Error
          ? signOutFailure.message
          : "Sign-out failed unexpectedly.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <main className="admin-state" role="alert">
      <p className="admin-eyebrow">Admin sign-in</p>
      <h1>Authentication is unavailable.</h1>
      <p>{error}</p>
      {signOutError && <p className="admin-alert">{signOutError}</p>}
      <div className="admin-actions">
        <button
          className="admin-button admin-button-primary"
          type="button"
          onClick={retry}
        >
          Retry
        </button>
        <Link className="admin-link" to="/">
          Return to portfolio
        </Link>
        {user && (
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        )}
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  const { status, error: authError, retry, user } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (status === "authorized") {
    return <Navigate to="/admin" replace />;
  }

  if (status === "error") {
    return <AuthSetupError error={authError} retry={retry} user={user} />;
  }

  if (status === "loading" || status === "checking-admin") {
    return (
      <main className="admin-state" aria-live="polite" aria-busy="true">
        <p className="admin-eyebrow">Admin sign-in</p>
        <h1>Checking authentication</h1>
      </main>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setIsSubmitting(true);

    try {
      await signInAdmin(username, password);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Sign-in failed unexpectedly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    setFormError("");
    setIsSigningOut(true);

    try {
      await signOutAdmin();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Sign-out failed unexpectedly.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <main className="admin-login-shell">
      <div className="admin-login-top">
        <Link className="admin-brand" to="/">
          <span className="brand-mark">PS</span>
          <span>Prashant Shrestha</span>
        </Link>
        <Link className="admin-link" to="/">
          View portfolio
        </Link>
      </div>

      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <p className="admin-eyebrow">Private workspace</p>
        <h1 id="admin-login-title">Admin sign-in</h1>
        <p className="admin-login-description">
          This demo stores content in this browser only. Its client-side login
          is not server-side security.
        </p>

        {status === "unauthorized" && (
          <p className="admin-alert" role="alert">
            {authError || "This account is not authorized to access the dashboard."}
          </p>
        )}
        {formError && (
          <p className="admin-alert" role="alert">
            {formError}
          </p>
        )}

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-username">Username</label>
          <input
            id="admin-username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button
            className="admin-button admin-button-primary"
            type="submit"
            disabled={isSubmitting || isSigningOut}
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        {status === "unauthorized" && (
          <button
            className="admin-button admin-button-secondary admin-signout"
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut || isSubmitting}
          >
            {isSigningOut ? "Signing out…" : "Sign out of this account"}
          </button>
        )}
        <p className="admin-login-note">
          Default login is admin / admin. This client-side check is visible in
          the browser and is not secure authentication.
        </p>
      </section>
    </main>
  );
}
