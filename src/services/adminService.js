import { getSupabaseClient } from "../lib/supabaseClient.js";
import { isLocalDataMode } from "./dataProvider.js";
import { fetchLocalAdminStats } from "./localPortfolioStore.js";

let pendingStatsRequest;

async function getCount(query, label) {
  const { count, error } = await query;

  if (error) {
    throw new Error(`Could not load ${label} count: ${error.message}`);
  }

  if (typeof count !== "number") {
    throw new Error(`Supabase did not return a count for ${label}.`);
  }

  return count;
}

async function loadAdminDashboardStats() {
  const client = getSupabaseClient();
  const counts = await Promise.all([
    getCount(
      client.from("profiles").select("id", { count: "exact", head: true }),
      "profiles",
    ),
    getCount(
      client.from("experience").select("id", { count: "exact", head: true }),
      "experience",
    ),
    getCount(
      client.from("skills").select("id", { count: "exact", head: true }),
      "skills",
    ),
    getCount(
      client.from("projects").select("id", { count: "exact", head: true }),
      "projects",
    ),
    getCount(
      client.from("education").select("id", { count: "exact", head: true }),
      "education",
    ),
    getCount(
      client.from("certifications").select("id", { count: "exact", head: true }),
      "certifications and achievements",
    ),
    getCount(
      client.from("messages").select("id", { count: "exact", head: true }),
      "messages",
    ),
    getCount(
      client
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      "new messages",
    ),
  ]);

  return {
    profiles: counts[0],
    experience: counts[1],
    skills: counts[2],
    projects: counts[3],
    education: counts[4],
    certifications: counts[5],
    messages: counts[6],
    newMessages: counts[7],
  };
}

export function fetchAdminDashboardStats() {
  if (isLocalDataMode()) {
    return Promise.resolve(fetchLocalAdminStats());
  }

  if (!pendingStatsRequest) {
    pendingStatsRequest = loadAdminDashboardStats().finally(() => {
      pendingStatsRequest = null;
    });
  }

  return pendingStatsRequest;
}
