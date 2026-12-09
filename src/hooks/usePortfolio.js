import { useEffect, useState } from "react";
import { fetchPortfolio } from "../services/portfolioService.js";

export default function usePortfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError(null);

    fetchPortfolio()
      .then((data) => {
        if (isActive) {
          setPortfolio(data);
        }
      })
      .catch((loadError) => {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "An unexpected error occurred while loading the portfolio.",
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
    portfolio,
    error,
    isLoading,
    retry: () => setRetryCount((count) => count + 1),
  };
}
