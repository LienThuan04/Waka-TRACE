import { parseCardOptions } from "@/lib/embed";
import { fetchWakaStats } from "@/lib/waka/client";
import { LiveCard } from "@/live/LiveCard";

export const dynamic = "force-dynamic";

export default async function LiveCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ username }, rawQuery] = await Promise.all([params, searchParams]);
  const options = parseCardOptions(rawQuery);

  const initialResult = await fetchWakaStats(username, {
    source: options.source,
    range: options.range,
    displayName: options.display_name ?? undefined,
    maxLangs: options.max_langs,
    maxProjects: options.max_projects,
    hideOther: options.hide_other,
  });

  return (
    <main style={{ background: "transparent", margin: 0, padding: 0 }}>
      <LiveCard
        username={username}
        options={options}
        initialResult={initialResult}
      />
    </main>
  );
}
