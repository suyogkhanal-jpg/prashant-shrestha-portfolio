export function getDataMode() {
  const configuredMode = import.meta.env.VITE_DATA_PROVIDER?.trim().toLowerCase();

  if (!configuredMode) {
    return import.meta.env.PROD ? "supabase" : "local";
  }

  if (configuredMode === "local") {
    return "local";
  }

  if (configuredMode === "supabase") {
    return "supabase";
  }

  throw new Error(
    `Unsupported VITE_DATA_PROVIDER "${configuredMode}". Use "local" or "supabase".`,
  );
}

export function isLocalDataMode() {
  return getDataMode() === "local";
}
