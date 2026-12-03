import type { WakaCardOptions } from "@/lib/options";
import { normalizeStats } from "@/lib/waka/normalize";
import type { RawWakaStatsData } from "@/lib/waka/schema";
import type { WakaCardData } from "@/lib/waka/types";

export const DEFAULT_DEMO_USERNAME = "66e506fe-4593-425e-9957-fefffdd20a83";
export const DEFAULT_DEMO_DISPLAY_NAME = "LianHarman";

const RAW_DEMO_PAYLOAD: RawWakaStatsData = {
  username: DEFAULT_DEMO_DISPLAY_NAME,
  user_id: DEFAULT_DEMO_USERNAME,
  range: "last_7_days",
  human_readable_range: "last 7 days",
  total_seconds: 102420.5,
  total_seconds_including_other_language: 106020.5,
  daily_average: 14631.5,
  daily_average_including_other_language: 15145.7,
  human_readable_total: "28 hrs 27 mins",
  human_readable_total_including_other_language: "29 hrs 27 mins",
  human_readable_daily_average: "4 hrs 3 mins",
  human_readable_daily_average_including_other_language: "4 hrs 12 mins",
  is_up_to_date: true,
  is_including_today: false,
  is_coding_activity_visible: true,
  best_day: {
    date: "2026-11-28",
    text: "6 hrs 42 mins",
    total_seconds: 24120,
  },
  languages: [
    {
      name: "TypeScript",
      total_seconds: 48400,
      percent: 45.6,
      digital: "13:26",
      text: "13 hrs 26 mins",
    },
    {
      name: "Python",
      total_seconds: 22100,
      percent: 20.8,
      digital: "6:08",
      text: "6 hrs 8 mins",
    },
    {
      name: "CSS",
      total_seconds: 13800,
      percent: 13.0,
      digital: "3:50",
      text: "3 hrs 50 mins",
    },
    {
      name: "Go",
      total_seconds: 6400,
      percent: 6.0,
      digital: "1:46",
      text: "1 hr 46 mins",
    },
    {
      name: "JSON",
      total_seconds: 4800,
      percent: 4.5,
      digital: "1:20",
      text: "1 hr 20 mins",
    },
    {
      name: "Markdown",
      total_seconds: 4120.5,
      percent: 3.9,
      digital: "1:08",
      text: "1 hr 8 mins",
    },
    {
      name: "SQL",
      total_seconds: 3400,
      percent: 3.2,
      digital: "0:56",
      text: "56 mins",
    },
    {
      name: "Other",
      total_seconds: 3000,
      percent: 3.0,
      digital: "0:50",
      text: "50 mins",
    },
  ],
  editors: [
    {
      name: "VS Code",
      total_seconds: 86000,
      percent: 81.1,
      digital: "23:53",
      text: "23 hrs 53 mins",
    },
    {
      name: "Cursor",
      total_seconds: 20020.5,
      percent: 18.9,
      digital: "5:33",
      text: "5 hrs 33 mins",
    },
  ],
  operating_systems: [
    {
      name: "Windows",
      total_seconds: 106020.5,
      percent: 100.0,
      digital: "29:27",
      text: "29 hrs 27 mins",
    },
  ],
  categories: [
    {
      name: "Coding",
      total_seconds: 98000,
      percent: 92.4,
      digital: "27:13",
      text: "27 hrs 13 mins",
    },
    {
      name: "Debugging",
      total_seconds: 8020.5,
      percent: 7.6,
      digital: "2:13",
      text: "2 hrs 13 mins",
    },
  ],
  projects: [
    {
      name: "Waka-TRACE",
      total_seconds: 42200,
      percent: 39.8,
      digital: "11:43",
      text: "11 hrs 43 mins",
    },
    {
      name: "Discord-PULSE",
      total_seconds: 30400,
      percent: 28.7,
      digital: "8:26",
      text: "8 hrs 26 mins",
    },
    {
      name: "Spotify-SPARK",
      total_seconds: 18420.5,
      percent: 17.4,
      digital: "5:07",
      text: "5 hrs 7 mins",
    },
    {
      name: "My-Portfolio",
      total_seconds: 9600,
      percent: 9.0,
      digital: "2:40",
      text: "2 hrs 40 mins",
    },
    {
      name: "LienThuan04",
      total_seconds: 5400,
      percent: 5.1,
      digital: "1:30",
      text: "1 hr 30 mins",
    },
  ],
};

export const DEMO_CARD_DATA: WakaCardData = normalizeStats(RAW_DEMO_PAYLOAD, {
  username: DEFAULT_DEMO_USERNAME,
  displayName: DEFAULT_DEMO_DISPLAY_NAME,
  source: "wakatime",
  requestedRange: "auto",
  maxLangs: 8,
  maxProjects: 5,
  hideOther: false,
});

export function buildDemoCardData(
  options: WakaCardOptions,
  username: string,
  displayName: string,
): WakaCardData {
  const effectiveRange = options.range === "auto" ? "last_7_days" : options.range;
  const humanReadableRange =
    effectiveRange === "all_time"
      ? "since Oct 2024"
      : effectiveRange.replaceAll("_", " ");

  return normalizeStats(
    {
      ...RAW_DEMO_PAYLOAD,
      range: effectiveRange,
      human_readable_range: humanReadableRange,
    },
    {
      username,
      displayName,
      source: options.source,
      requestedRange: options.range,
      maxLangs: options.max_langs,
      maxProjects: options.max_projects,
      hideOther: options.hide_other,
    },
  );
}
