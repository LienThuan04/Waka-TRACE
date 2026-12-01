import { z } from "zod";

const metricEntrySchema = z
  .object({
    name: z.string(),
    total_seconds: z.number().finite().nonnegative().optional().default(0),
    percent: z.number().finite().min(0).max(100).optional().default(0),
    digital: z.string().optional(),
    text: z.string().optional(),
    hours: z.number().finite().nonnegative().optional(),
    minutes: z.number().finite().nonnegative().optional(),
  })
  .passthrough();

const bestDaySchema = z
  .object({
    date: z.string(),
    text: z.string().optional(),
    total_seconds: z.number().finite().nonnegative().optional().default(0),
  })
  .passthrough();

const dayEntrySchema = z
  .object({
    date: z.string(),
    grand_total: z
      .object({
        hours: z.number().optional(),
        minutes: z.number().optional(),
        total_seconds: z.number().finite().nonnegative().optional().default(0),
        digital: z.string().optional(),
        text: z.string().optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export const wakaStatsDataSchema = z
  .object({
    username: z.string().nullable().optional(),
    user_id: z.string().nullable().optional(),
    range: z.string().optional(),
    human_readable_range: z.string().nullable().optional(),
    total_seconds: z.number().finite().nonnegative().optional(),
    total_seconds_including_other_language: z.number().finite().nonnegative().optional(),
    daily_average: z.number().finite().nonnegative().optional(),
    daily_average_including_other_language: z.number().finite().nonnegative().optional(),
    human_readable_total: z.string().optional(),
    human_readable_total_including_other_language: z.string().optional(),
    human_readable_daily_average: z.string().optional(),
    human_readable_daily_average_including_other_language: z.string().optional(),
    best_day: bestDaySchema.nullable().optional(),
    languages: z.array(metricEntrySchema).optional().default([]),
    editors: z.array(metricEntrySchema).optional().default([]),
    operating_systems: z.array(metricEntrySchema).optional().default([]),
    categories: z.array(metricEntrySchema).optional().default([]),
    projects: z.array(metricEntrySchema).optional().default([]),
    ai_models: z.array(metricEntrySchema).optional().default([]),
    days: z.array(dayEntrySchema).optional().default([]),
    status: z.string().optional(),
    is_up_to_date: z.boolean().optional(),
    is_including_today: z.boolean().optional(),
    is_coding_activity_visible: z.boolean().optional(),
    is_language_usage_visible: z.boolean().optional(),
    is_editor_usage_visible: z.boolean().optional(),
    is_category_usage_visible: z.boolean().optional(),
    is_os_usage_visible: z.boolean().optional(),
    is_project_usage_visible: z.boolean().optional(),
  })
  .passthrough();

export const wakaStatsEnvelopeSchema = z
  .object({
    data: wakaStatsDataSchema.optional(),
    error: z.string().optional(),
    message: z.string().optional(),
  })
  .passthrough();

export const wakaTodayDataSchema = z
  .object({
    grand_total: z
      .object({
        total_seconds: z.number().finite().nonnegative().optional().default(0),
        text: z.string().optional(),
        digital: z.string().optional(),
      })
      .passthrough()
      .optional(),
    range: z
      .object({
        date: z.string().optional(),
        text: z.string().optional(),
      })
      .passthrough()
      .optional(),
    languages: z.array(metricEntrySchema).optional().default([]),
    editors: z.array(metricEntrySchema).optional().default([]),
    operating_systems: z.array(metricEntrySchema).optional().default([]),
    categories: z.array(metricEntrySchema).optional().default([]),
    projects: z.array(metricEntrySchema).optional().default([]),
    ai_models: z.array(metricEntrySchema).optional().default([]),
  })
  .passthrough();

export const wakaTodayEnvelopeSchema = z
  .object({
    data: wakaTodayDataSchema.optional(),
    error: z.string().optional(),
    message: z.string().optional(),
  })
  .passthrough();

export type RawWakaMetricEntry = z.input<typeof metricEntrySchema>;
export type RawWakaStatsData = z.input<typeof wakaStatsDataSchema>;
export type RawWakaTodayData = z.input<typeof wakaTodayDataSchema>;
