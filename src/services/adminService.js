import { fetchLocalAdminStats } from "./localPortfolioStore.js";

export async function fetchAdminDashboardStats() {
  return fetchLocalAdminStats();
}
