import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@clerk/clerk-react";
import { API_BASE_URL } from "../lib/api";
import type { RateLimitStatus } from "../lib/types";

export function useRateLimitStatus() {
  const { getToken } = useAuth();
  const [status, setStatus] = useState<RateLimitStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE_URL}/api/arena/rate-limit-status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch rate limit status");
      const data: RateLimitStatus = await res.json();
      setStatus(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { status, loading, refetch };
}