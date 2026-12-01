export type WakaSource = "wakatime" | "wakapi";

export type WakaRange =
  | "auto"
  | "last_7_days"
  | "last_30_days"
  | "last_6_months"
  | "last_year"
  | "all_time"
  | "today";

export type WakaStatus =
  | "ok"
  | "empty"
  | "private"
  | "compiling"
  | "not_found"
  | "invalid_username"
  | "upstream_error";

export interface WakaMetricItem {
  name: string;
  totalSeconds: number;
  percent: number;
  text: string;
  digital: string;
  color: string;
}

export interface WakaBestDay {
  date: string;
  text: string;
  totalSeconds: number;
}

export interface WakaDayPoint {
  date: string;
  totalSeconds: number;
  text: string;
}

export interface WakaCardData {
  username: string;
  displayName: string;
  source: WakaSource;
  range: string;
  rangeLabel: string;
  totalSeconds: number;
  totalText: string;
  dailyAvgSeconds: number;
  dailyAvgText: string;
  bestDay: WakaBestDay | null;
  languages: WakaMetricItem[];
  editors: WakaMetricItem[];
  operatingSystems: WakaMetricItem[];
  categories: WakaMetricItem[];
  projects: WakaMetricItem[];
  aiModels: WakaMetricItem[];
  days: WakaDayPoint[];
  isUpToDate: boolean;
  isIncludingToday: boolean;
  fromCache: boolean;
}

export interface WakaErrorInfo {
  status: Exclude<WakaStatus, "ok">;
  title: string;
  message: string;
}

export interface WakaFetchResult {
  status: WakaStatus;
  data: WakaCardData;
  error?: WakaErrorInfo;
  complete: boolean;
  fromStore?: boolean;
}
