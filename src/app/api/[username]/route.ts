import { NextRequest, NextResponse } from "next/server";
import { PARTIAL_CACHE, SNAPSHOT_CACHE } from "@/lib/cache-policy";
import { parseOptions } from "@/lib/options";
import { renderSvg } from "@/lib/svg/render";
import { fetchWakaStats } from "@/lib/waka/client";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> },
): Promise<NextResponse> {
  const { username } = await context.params;
  const options = parseOptions(request.nextUrl.searchParams);

  const result = await fetchWakaStats(username, {
    source: options.source,
    range: options.range,
    displayName: options.display_name ?? undefined,
    maxLangs: options.max_langs,
    maxProjects: options.max_projects,
    hideOther: options.hide_other,
  });

  const svg = renderSvg(result.data, options, result.error);
  const cacheControl = result.complete ? SNAPSHOT_CACHE : PARTIAL_CACHE;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
