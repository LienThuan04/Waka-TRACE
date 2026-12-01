import type { WakaErrorInfo } from "@/lib/waka/types";
import type { EditorialPalette } from "./theme-kit";
import { truncateText } from "./theme-kit";

export function measureStatusNotice(
  error: WakaErrorInfo,
  cardWidth: number,
  horizontalInset = 72,
): number {
  const charsPerLine = Math.max(22, Math.floor((cardWidth - horizontalInset) / 6.8));
  const titleLen = Math.min(error.title.length, 48);
  const msgLen = Math.min(error.message.length, 160);
  const titleLines = Math.min(
    2,
    Math.max(1, Math.ceil(titleLen / Math.max(18, charsPerLine - 4))),
  );
  const msgLines = Math.min(5, Math.max(1, Math.ceil(msgLen / charsPerLine)));
  return Math.max(88, 24 + 2 + titleLines * 18 + 6 + msgLines * 17 + 8);
}

export function StatusNotice({
  error,
  palette,
  width,
  horizontalInset = 72,
}: {
  error: WakaErrorInfo;
  palette: EditorialPalette;
  width: number;
  horizontalInset?: number;
}) {
  const minHeight = measureStatusNotice(error, width, horizontalInset);
  return (
    <div
      className="wt-status-box"
      style={{
        backgroundColor: palette.surfaceSoft,
        borderColor: palette.hairline,
        minHeight: `${minHeight}px`,
        padding: "12px 14px",
        gap: "6px",
      }}
    >
      <div
        className="wt-status-title"
        style={{ color: palette.ink, lineHeight: "18px" }}
      >
        {truncateText(error.title, 48)}
      </div>
      <div
        className="wt-status-msg"
        style={{ color: palette.inkMute, lineHeight: "17px" }}
      >
        {truncateText(error.message, 160)}
      </div>
    </div>
  );
}
