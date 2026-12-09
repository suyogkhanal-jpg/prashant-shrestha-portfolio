import { getSupabaseClient } from "../lib/supabaseClient.js";
import { isLocalDataMode } from "./dataProvider.js";

const LOCAL_ADMIN_SESSION_KEY = "prashant-portfolio-local-admin";
const LOCAL_AUTH_EVENT = "portfolio:auth-changed";

export function getLocalAdminUser() {
  if (!isLocalDataMode() || !window.sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY)) {
    return null;
  }

  return { email: "Local demo admin" };
}

export async function signInAdmin(email, password) {
  if (isLocalDataMode()) {
    window.sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, "true");
    window.dispatchEvent(new CustomEvent(LOCAL_AUTH_EVENT));
    return { email: "Local demo admin" };
  }

  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(`Sign-in failed: ${error.message}`);
  }

  if (!data.user) {
    throw new Error("Sign-in completed without returning an authenticated user.");
  }

  return data.user;
}

export async function signOutAdmin() {
  if (isLocalDataMode()) {
    window.sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
    window.dispatchEvent(new CustomEvent(LOCAL_AUTH_EVENT));
    return;
  }

  const client = getSupabaseClient();
  const { error } = await client.auth.signOut();

  if (error) {
    throw new Error(`Sign-out failed: ${error.message}`);
  }
}
