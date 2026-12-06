import type { WakaMetricItem } from "@/lib/waka/types";
import type { EditorialPalette } from "./theme-kit";
import { truncateText } from "./theme-kit";

const PROJECT_CHIP_HEIGHT = 26;
const PROJECT_GRID_GAP = 6;

export function getProjectsColumns(cardWidth: number): number {
  return cardWidth < 360 ? 1 : 2;
}

export function measureProjectsGrid(count: number, cardWidth: number): number {
  if (count <= 0) return 0;
  const cols = getProjectsColumns(cardWidth);
  const rows = Math.ceil(count / cols);
  return rows * PROJECT_CHIP_HEIGHT + Math.max(0, rows - 1) * PROJECT_GRID_GAP;
}

export const PROJECTS_GRID_CSS = `
.wt-projects-grid {
  display: grid;
  gap: 6px;
}
.wt-proj-chip {
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
  font-size: 11px;
  line-height: 14px;
}
.wt-proj-name {
  min-width: 0;
  flex: 1;
  font-weight: 540;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-proj-time {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
`;

export function ProjectsGrid({
  projects,
  cardWidth,
  palette,
  chipBg,
}: {
  projects: readonly WakaMetricItem[];
  cardWidth: number;
  palette: EditorialPalette;
  chipBg?: string;
}) {
  if (projects.length === 0) return null;
  const cols = getProjectsColumns(cardWidth);
  const chipWidth = Math.floor((cardWidth - 44 - (cols - 1) * PROJECT_GRID_GAP) / cols);
  const maxNameChars = Math.min(
    48,
    Math.max(16, Math.floor(Math.max(96, chipWidth - 82) / 6.4)),
  );

  return (
    <div
      className="wt-projects-grid"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {projects.map((proj) => (
        <span
          key={proj.name}
          className="wt-proj-chip"
          style={{
            backgroundColor: chipBg ?? palette.surfaceSoft,
            borderColor: palette.hairline,
            color: palette.ink,
          }}
        >
          <span className="wt-proj-name">{truncateText(proj.name, maxNameChars)}</span>
          <span className="wt-proj-time" style={{ color: palette.inkMute }}>
            {proj.text}
          </span>
        </span>
      ))}
    </div>
  );
}
