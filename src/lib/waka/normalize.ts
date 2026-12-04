import { resolveLanguageColor } from "./colors";
import type { RawWakaMetricEntry, RawWakaStatsData, RawWakaTodayData } from "./schema";
import type {
  WakaBestDay,
  WakaCardData,
  WakaDayPoint,
  WakaMetricItem,
  WakaSource,
} from "./types";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const RANGE_LABELS: Readonly<Record<string, string>> = {
  auto: "Public Range",
  last_7_days: "Last 7 Days",
  last_30_days: "Last 30 Days",
  last_6_months: "Last 6 Months",
  last_year: "Last Year",
  all_time: "All Time",
  today: "Today",
};

/** Format seconds as concise human-readable coding duration. */
export function formatDuration(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) : 0;
  if (safe === 0) return "0 mins";
  if (safe < 60) return `${safe} secs`;
  const totalMinutes = Math.floor(safe / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} ${minutes === 1 ? "min" : "mins"}`;
  if (minutes === 0) return `${hours} ${hours === 1 ? "hr" : "hrs"}`;
  return `${hours} ${hours === 1 ? "hr" : "hrs"} ${minutes} ${minutes === 1 ? "min" : "mins"}`;
}

function formatDigital(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  return `${hours}:${String(minutes).padStart(2, "0")}`;
}

/** Pick the best human-readable label for a handle (explicit displayName > non-UUID username > shortened UUID). */
export function formatHandleLabel(
  username: string,
  apiUsername?: string | null,
  displayName?: string | null,
): string {
  const explicit = displayName?.trim();
  if (explicit) return explicit;
  const apiClean = apiUsername?.trim();
  if (apiClean && !UUID_REGEX.test(apiClean)) return apiClean;
  const handleClean = username.trim().replace(/^@/, "");
  if (UUID_REGEX.test(handleClean)) {
    return `${handleClean.slice(0, 8)}…`;
  }
  return handleClean || "Developer";
}

/** Format a friendly label for the stats time range. */
export function formatRangeLabel(range?: string | null, humanReadableRange?: string | null): string {
  const normalized = range?.trim().toLowerCase() ?? "";
  if (normalized && RANGE_LABELS[normalized]) {
    if (normalized === "all_time" && humanReadableRange?.trim()) {
      return `All Time (${humanReadableRange.trim()})`;
    }
    return RANGE_LABELS[normalized];
  }
  if (humanReadableRange?.trim()) return humanReadableRange.trim();
  return "Coding Stats";
}

function normalizeMetricList(
  entries: readonly RawWakaMetricEntry[],
  options: { limit: number; hideOther: boolean; useLinguistColors: boolean },
): WakaMetricItem[] {
  const filtered = entries
    .filter((entry) => {
      const name = entry.name.trim();
      if (!name) return false;
      if (options.hideOther && name.toLowerCase() === "other") return false;
      return (entry.total_seconds ?? 0) > 0 || (entry.percent ?? 0) > 0;
    })
    .slice()
    .sort(
      (a, b) =>
        (b.total_seconds ?? 0) - (a.total_seconds ?? 0) ||
        (b.percent ?? 0) - (a.percent ?? 0),
    );

  const capped = filtered.slice(0, options.limit);
  const sumSeconds = capped.reduce((acc, item) => acc + (item.total_seconds ?? 0), 0);

  return capped.map((item) => {
    const cleanName = item.name.trim();
    const secs = item.total_seconds ?? 0;
    const pct = item.percent ?? 0;
    const rawPercent =
      pct > 0 ? pct : sumSeconds > 0 ? (secs / sumSeconds) * 100 : 0;
    const clampedPercent = Math.round(Math.min(100, Math.max(0, rawPercent)) * 10) / 10;
    const text = item.text?.trim() || formatDuration(secs);
    const digital = item.digital?.trim() || formatDigital(secs);
    return {
      name: cleanName,
      totalSeconds: secs,
      percent: clampedPercent,
      text,
      digital,
      color: options.useLinguistColors ? resolveLanguageColor(cleanName) : "#c9b4fa",
    };
  });
}

export interface NormalizeContext {
  username: string;
  displayName?: string;
  source: WakaSource;
  requestedRange: string;
  maxLangs: number;
  maxProjects: number;
  hideOther: boolean;
  fromCache?: boolean;
}

/** Normalize raw WakaTime/Wakapi `/stats` payload into deterministic `WakaCardData`. */
export function normalizeStats(raw: RawWakaStatsData, ctx: NormalizeContext): WakaCardData {
  const effectiveRange = raw.range?.trim() || ctx.requestedRange;
  const totalSeconds =
    (ctx.hideOther ? raw.total_seconds : raw.total_seconds_including_other_language ?? raw.total_seconds) ?? 0;
  const dailyAvgSeconds =
    (ctx.hideOther
      ? raw.daily_average
      : raw.daily_average_including_other_language ?? raw.daily_average) ?? 0;

  const totalText =
    (ctx.hideOther
      ? raw.human_readable_total
      : raw.human_readable_total_including_other_language ?? raw.human_readable_total)?.trim() ||
    formatDuration(totalSeconds);

  const dailyAvgText =
    (ctx.hideOther
      ? raw.human_readable_daily_average
      : raw.human_readable_daily_average_including_other_language ?? raw.human_readable_daily_average)?.trim() ||
    formatDuration(dailyAvgSeconds);

  const days: WakaDayPoint[] = (raw.days ?? [])
    .filter((d) => Boolean(d.grand_total))
    .map((d) => ({
      date: d.date,
      totalSeconds: d.grand_total?.total_seconds ?? 0,
      text: d.grand_total?.text?.trim() || formatDuration(d.grand_total?.total_seconds ?? 0),
    }));

  const peakDayFromDays =
    days.length > 0
      ? days.reduce((best, curr) => (curr.totalSeconds > best.totalSeconds ? curr : best), days[0]!)
      : null;

  const bestDay: WakaBestDay | null = raw.best_day
    ? {
        date: raw.best_day.date,
        totalSeconds: raw.best_day.total_seconds ?? 0,
        text: raw.best_day.text?.trim() || formatDuration(raw.best_day.total_seconds ?? 0),
      }
    : peakDayFromDays && peakDayFromDays.totalSeconds > 0
      ? {
          date: peakDayFromDays.date,
          totalSeconds: peakDayFromDays.totalSeconds,
          text: peakDayFromDays.text,
        }
      : null;

  return {
    username: ctx.username,
    displayName: formatHandleLabel(ctx.username, raw.username, ctx.displayName),
    source: ctx.source,
    range: effectiveRange,
    rangeLabel: formatRangeLabel(effectiveRange, raw.human_readable_range),
    totalSeconds,
    totalText,
    dailyAvgSeconds,
    dailyAvgText,
    bestDay,
    languages: normalizeMetricList(raw.languages ?? [], {
      limit: ctx.maxLangs,
      hideOther: ctx.hideOther,
      useLinguistColors: true,
    }),
    editors: normalizeMetricList(raw.editors ?? [], {
      limit: 4,
      hideOther: false,
      useLinguistColors: false,
    }),
    operatingSystems: normalizeMetricList(raw.operating_systems ?? [], {
      limit: 3,
      hideOther: false,
      useLinguistColors: false,
    }),
    categories: normalizeMetricList(raw.categories ?? [], {
      limit: 4,
      hideOther: false,
      useLinguistColors: false,
    }),
    projects: normalizeMetricList(raw.projects ?? [], {
      limit: ctx.maxProjects,
      hideOther: false,
      useLinguistColors: false,
    }),
    aiModels: normalizeMetricList(raw.ai_models ?? [], {
      limit: 4,
      hideOther: false,
      useLinguistColors: false,
    }),
    days,
    isUpToDate: raw.is_up_to_date ?? true,
    isIncludingToday: raw.is_including_today ?? false,
    fromCache: ctx.fromCache ?? false,
  };
}

/** Normalize WakaTime `/users/current/status_bar/today` payload into `WakaCardData`. */
export function normalizeTodayStats(raw: RawWakaTodayData, ctx: NormalizeContext): WakaCardData {
  const totalSeconds = raw.grand_total?.total_seconds ?? 0;
  const totalText = raw.grand_total?.text?.trim() || formatDuration(totalSeconds);
  const dateLabel = raw.range?.text?.trim() || "Today";

  return {
    username: ctx.username,
    displayName: formatHandleLabel(ctx.username, null, ctx.displayName),
    source: ctx.source,
    range: "today",
    rangeLabel: dateLabel,
    totalSeconds,
    totalText,
    dailyAvgSeconds: totalSeconds,
    dailyAvgText: totalText,
    bestDay: null,
    languages: normalizeMetricList(raw.languages ?? [], {
      limit: ctx.maxLangs,
      hideOther: ctx.hideOther,
      useLinguistColors: true,
    }),
    editors: normalizeMetricList(raw.editors ?? [], {
      limit: 4,
      hideOther: false,
      useLinguistColors: false,
    }),
    operatingSystems: normalizeMetricList(raw.operating_systems ?? [], {
      limit: 3,
      hideOther: false,
      useLinguistColors: false,
    }),
    categories: normalizeMetricList(raw.categories ?? [], {
      limit: 4,
      hideOther: false,
      useLinguistColors: false,
    }),
    projects: normalizeMetricList(raw.projects ?? [], {
      limit: ctx.maxProjects,
      hideOther: false,
      useLinguistColors: false,
    }),
    aiModels: normalizeMetricList(raw.ai_models ?? [], {
      limit: 4,
      hideOther: false,
      useLinguistColors: false,
    }),
    days: [],
    isUpToDate: true,
    isIncludingToday: true,
    fromCache: ctx.fromCache ?? false,
  };
}

/** Create empty placeholder `WakaCardData` for fallback/error card rendering. */
export function createFallbackCardData(
  username: string,
  displayName: string | undefined,
  source: WakaSource,
  range: string,
): WakaCardData {
  return {
    username,
    displayName: formatHandleLabel(username, null, displayName),
    source,
    range,
    rangeLabel: formatRangeLabel(range),
    totalSeconds: 0,
    totalText: "0 mins",
    dailyAvgSeconds: 0,
    dailyAvgText: "0 mins",
    bestDay: null,
    languages: [],
    editors: [],
    operatingSystems: [],
    categories: [],
    projects: [],
    aiModels: [],
    days: [],
    isUpToDate: true,
    isIncludingToday: false,
    fromCache: false,
  };
}
