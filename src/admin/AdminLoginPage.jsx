import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { isLocalDataMode } from "../services/dataProvider.js";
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isLocalMode = isLocalDataMode();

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
      await signInAdmin(email, password);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Sign-in failed unexpectedly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLocalSignIn() {
    setFormError("");
    setIsSubmitting(true);

    try {
      await signInAdmin("", "");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Could not open the local demo dashboard.",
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
          {isLocalMode
            ? "Open the local demo dashboard to manage content saved in this browser."
            : "Sign in with an account created by the website owner and allowlisted in Supabase."}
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

        {isLocalMode ? (
          <div className="admin-login-form">
            <button
              className="admin-button admin-button-primary"
              type="button"
              onClick={handleLocalSignIn}
              disabled={isSubmitting}
            >
              Open local admin dashboard
            </button>
            <p className="admin-login-note">
              Local demo mode has no server-side authentication. Changes and
              messages are stored only in this browser; use Supabase for shared,
              protected portfolio management.
            </p>
          </div>
        ) : (
          <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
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
        )}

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
        {!isLocalMode && (
          <p className="admin-login-note">
            Admin accounts are created by the website owner in Supabase. Public
            registration is not available.
          </p>
        )}
      </section>
    </main>
  );
}
