import { headers } from "next/headers";
import { CardStudio } from "@/components/studio/CardStudio";
import {
  DEFAULT_DEMO_DISPLAY_NAME,
  DEFAULT_DEMO_USERNAME,
} from "@/lib/demo-data";
import { getFeedbackUrl } from "@/lib/feedback";
import { DEFAULT_OPTIONS } from "@/lib/options";
import { fetchWakaStats, sanitizeUsername } from "@/lib/waka/client";

export const dynamic = "force-dynamic";

async function resolveOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  try {
    const hdrs = await headers();
    const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
    const proto = hdrs.get("x-forwarded-proto") || "https";
    if (host) return `${proto}://${host}`;
  } catch {
    // Fallback outside request scope.
  }

  return "https://waka-trace.vercel.app";
}

export default async function HomePage() {
  const demoUsername =
    process.env.NEXT_PUBLIC_DEMO_USERNAME?.trim() || DEFAULT_DEMO_USERNAME;
  const demoDisplayName =
    process.env.NEXT_PUBLIC_DEMO_DISPLAY_NAME?.trim() || DEFAULT_DEMO_DISPLAY_NAME;
  const configuredOwner = process.env.WAKATIME_OWNER_USERNAME
    ? sanitizeUsername(process.env.WAKATIME_OWNER_USERNAME)
    : null;
  const ownerApiKeyEnabled = Boolean(
    process.env.WAKATIME_API_KEY?.trim() && configuredOwner,
  );

  const [initialOrigin, initialLiveResult] = await Promise.all([
    resolveOrigin(),
    fetchWakaStats(demoUsername, {
      source: DEFAULT_OPTIONS.source,
      range: DEFAULT_OPTIONS.range,
      displayName: demoDisplayName,
      maxLangs: DEFAULT_OPTIONS.max_langs,
      maxProjects: DEFAULT_OPTIONS.max_projects,
      hideOther: DEFAULT_OPTIONS.hide_other,
    }),
  ]);

  return (
    <CardStudio
      initialOrigin={initialOrigin}
      demoUsername={demoUsername}
      demoDisplayName={demoDisplayName}
      ownerApiKeyEnabled={ownerApiKeyEnabled}
      ownerUsername={configuredOwner}
      feedbackUrl={getFeedbackUrl()}
      initialLiveResult={initialLiveResult}
    />
  );
}
