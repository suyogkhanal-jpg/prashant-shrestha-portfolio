import { fetchLocalPortfolio } from "./localPortfolioStore.js";

export async function fetchPortfolio() {
  return fetchLocalPortfolio();
}
