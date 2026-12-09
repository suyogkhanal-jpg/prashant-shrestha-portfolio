import { useEffect, useState } from "react";
import { fetchAdminCollection } from "../services/adminContentService.js";

export default function useAdminCollection(table) {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError(null);

    fetchAdminCollection(table)
      .then((data) => {
        if (isActive) {
          setRecords(data);
        }
      })
      .catch((loadError) => {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : `Could not load ${table}.`,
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
  }, [retryCount, table]);

  return {
    records,
    error,
    isLoading,
    retry: () => setRetryCount((count) => count + 1),
  };
}
