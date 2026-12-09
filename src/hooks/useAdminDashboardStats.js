import { useEffect, useState } from "react";
import { fetchAdminDashboardStats } from "../services/adminService.js";

export default function useAdminDashboardStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError(null);

    fetchAdminDashboardStats()
      .then((data) => {
        if (isActive) {
          setStats(data);
        }
      })
      .catch((loadError) => {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "An unexpected error occurred while loading dashboard statistics.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [retryCount]);

  return {
    stats,
    error,
    isLoading,
    retry: () => setRetryCount((count) => count + 1),
  };
}
