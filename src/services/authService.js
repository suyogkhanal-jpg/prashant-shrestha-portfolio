const LOCAL_ADMIN_SESSION_KEY = "prashant-portfolio-admin-session-v2";
const LOCAL_AUTH_EVENT = "portfolio:auth-changed";
const adminUsername = import.meta.env.VITE_ADMIN_USERNAME?.trim() || "admin";
const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || "admin";

export function getLocalAdminUser() {
  if (!window.sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY)) {
    return null;
  }

  return { username: adminUsername };
}

export async function signInAdmin(username, password) {
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    username.trim().toLowerCase() !== adminUsername.toLowerCase() ||
    password !== adminPassword
  ) {
    throw new Error("Invalid username or password.");
  }

  window.sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, "true");
  window.dispatchEvent(new CustomEvent(LOCAL_AUTH_EVENT));
  return { username: adminUsername };
}

export function signOutAdmin() {
  window.sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
  window.dispatchEvent(new CustomEvent(LOCAL_AUTH_EVENT));
}
