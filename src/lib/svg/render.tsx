// The explicit edge server entry avoids Next's RSC-only alias for react-dom/server.
// It produces clean static XHTML inside an inline SVG container.
import { renderToStaticMarkup } from "react-dom/server.edge";
import { getTheme } from "@/card/theme-registry";
import type { CardError } from "@/card/types";
import type { WakaCardOptions } from "@/lib/options";
import type { WakaCardData } from "@/lib/waka/types";

function stripXmlForbiddenChars(markup: string): string {
  return markup
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "");
}

/**
 * Inside `<foreignObject>` the content is parsed as XHTML (the SVG is loaded as an image, i.e. XML),
 * so every nested `<svg>` needs its own SVG namespace or browsers drop it silently (invisible icons).
 */
function addNestedSvgNamespace(markup: string): string {
  const rootEnd = markup.indexOf(">") + 1;
  return (
    markup.slice(0, rootEnd) +
    markup.slice(rootEnd).replace(/<svg(?![^>]*\bxmlns=)(?=[\s>])/g, '<svg xmlns="http://www.w3.org/2000/svg"')
  );
}

export function renderSvg(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: CardError,
): string {
  const theme = getTheme(options.theme);
  const size = theme.measure(data, options, error);
  const Card = theme.Component;
  const ariaLabel = error?.title ?? `${data.displayName}'s coding activity`;

  const markup = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size.width}
      height={size.height}
      viewBox={`0 0 ${size.width} ${size.height}`}
      role="img"
      aria-label={ariaLabel}
    >
      <foreignObject x="0" y="0" width={size.width} height={size.height}>
        <div {...{ xmlns: "http://www.w3.org/1999/xhtml" }}>
          <Card data={data} options={options} error={error} target="svg" />
        </div>
      </foreignObject>
    </svg>,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>${stripXmlForbiddenChars(addNestedSvgNamespace(markup))}`;
}
