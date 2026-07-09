"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardData } from "@/types/dashboard";

interface UseDashboard {
  data: DashboardData | null;
  loading: boolean;
  error: boolean;
  retry: () => void;
}

/** /api/dashboard 를 호출해 대시보드 데이터를 로드한다. 로딩/실패/재시도 상태 관리. */
export function useDashboard(): UseDashboard {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error(String(res.status));
      setData((await res.json()) as DashboardData);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, retry: load };
}
