"use client";

import { useEffect, useRef, useState } from "react";
import type { WakaCardOptions } from "@/lib/options";
import { sanitizeUsername } from "@/lib/waka/client";
import type { WakaFetchResult } from "@/lib/waka/types";

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export interface UseWakaStatsState {
  result: WakaFetchResult;
  loading: boolean;
}

export function useWakaStats(
  rawUsername: string,
  options: WakaCardOptions,
  initialResult: WakaFetchResult,
  enabled = true,
  fallbackDisplayName?: string,
): UseWakaStatsState {
  const [result, setResult] = useState<WakaFetchResult>(initialResult);
  const [loading, setLoading] = useState(false);
  const isFirstMount = useRef(true);

  const cleanUser = sanitizeUsername(rawUsername);
  const resolvedDisplayName = options.display_name || fallbackDisplayName || "";
  const query = new URLSearchParams({
    source: options.source,
    range: options.range,
    max_langs: String(options.max_langs),
    max_projects: String(options.max_projects),
    hide_other: String(options.hide_other),
    ...(resolvedDisplayName ? { display_name: resolvedDisplayName } : {}),
  }).toString();

  useEffect(() => {
    if (!enabled || !cleanUser) return;

    let aborted = false;
    let controller = new AbortController();

    const fetchLatest = async () => {
      controller.abort();
      controller = new AbortController();
      if (!aborted) setLoading(true);

      try {
        const res = await fetch(
          `/api/${encodeURIComponent(cleanUser)}/stats?${query}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const json = (await res.json()) as WakaFetchResult;
        if (!aborted && json && json.data) {
          setResult(json);
        }
      } catch {
        // Ignore aborts and transient network errors; retain previous state.
      } finally {
        if (!aborted) setLoading(false);
      }
    };

    const delayMs = isFirstMount.current ? 40 : 300;
    isFirstMount.current = false;

    const timer = window.setTimeout(() => {
      void fetchLatest();
    }, delayMs);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchLatest();
      }
    }, REFRESH_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchLatest();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      aborted = true;
      window.clearTimeout(timer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controller.abort();
    };
  }, [cleanUser, query, enabled]);

  return { result, loading };
}
