import type { ComponentType } from "react";
import type { OptionName, WakaCardOptions } from "@/lib/options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";

export type CardError = WakaErrorInfo;

export interface CardSize {
  width: number;
  height: number;
}

export interface CardProps {
  data: WakaCardData;
  options: WakaCardOptions;
  error?: CardError;
  target?: "svg" | "live";
}

export interface ThemeDefinition {
  name: string;
  label: string;
  supportedParams: readonly OptionName[];
  measure(data: WakaCardData, options: WakaCardOptions, error?: CardError): CardSize;
  Component: ComponentType<CardProps>;
}
