"use client";

import { useEffect, useRef } from "react";
import { getTheme } from "@/card/theme-registry";
import { useWakaStats } from "@/hooks/useWakaStats";
import type { WakaCardOptions } from "@/lib/options";
import type { WakaFetchResult } from "@/lib/waka/types";
import styles from "./LiveCard.module.css";

export interface LiveCardProps {
  username: string;
  options: WakaCardOptions;
  initialResult: WakaFetchResult;
}

export function LiveCard({ username, options, initialResult }: LiveCardProps) {
  const { result } = useWakaStats(username, options, initialResult, true);
  const containerRef = useRef<HTMLDivElement>(null);

  const theme = getTheme(options.theme);
  const size = theme.measure(result.data, options, result.error);
  const Card = theme.Component;

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof window === "undefined") return;

    const postHeight = () => {
      const measured = Math.ceil(node.getBoundingClientRect().height || size.height);
      if (window.parent && window.parent !== window && measured > 0 && measured < 10000) {
        window.parent.postMessage({ type: "wt:height", height: measured }, "*");
      }
    };

    postHeight();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(postHeight);
    observer.observe(node);
    return () => observer.disconnect();
  }, [size.height, size.width]);

  return (
    <div className={`${styles.liveShell} wt-live-root`}>
      <div
        ref={containerRef}
        className={styles.cardFrame}
        style={{ width: `${size.width}px` }}
      >
        <Card
          data={result.data}
          options={options}
          error={result.error}
          target="live"
        />
      </div>
    </div>
  );
}
