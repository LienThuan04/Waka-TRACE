"use client";

import { useMemo, useState } from "react";
import { getTheme, THEME_NAMES, THEME_WIDTHS } from "@/card/theme-registry";
import { useWakaStats } from "@/hooks/useWakaStats";
import { buildDemoCardData, DEMO_CARD_DATA } from "@/lib/demo-data";
import { buildEmbed, parseCardOptions, withOption } from "@/lib/embed";
import {
  getAvailableRanges,
  SOURCE_CHOICES,
  type OptionName,
  type WakaCardOptions,
} from "@/lib/options";
import {
  BORDERS,
  CHART_STYLES,
  FONTS,
  GRADIENT_PATTERNS,
  LANG_ICONS,
} from "@/lib/style-options";
import { sanitizeUsername } from "@/lib/waka/client";
import type { WakaFetchResult } from "@/lib/waka/types";
import { ColorControl, type ColorSwatch } from "./ColorControl";
import { GradientControl } from "./GradientControl";
import { PatternControl } from "./PatternControl";
import styles from "./CardStudio.module.css";

export interface CardStudioProps {
  initialOrigin: string;
  demoUsername: string;
  demoDisplayName: string;
  ownerApiKeyEnabled: boolean;
  ownerUsername: string | null;
  feedbackUrl: string;
  initialLiveResult: WakaFetchResult;
}

const THEME_BLURBS: Readonly<Record<string, string>> = {
  editorial: "Signature Indigo & Warm White",
  bento: "Asymmetric bento hero & stack",
  terminal: "Monospace CLI stats",
  glass: "Frosted split-pane sidebar",
  wave: "Liquid color wave card",
  compact: "Slim 100px README strip",
  neon: "Luminous cyberpunk HUD console",
  badge: "Compact 32px shields pill",
  mesh: "Hero typography over mesh wash",
  blueprint: "CAD title-block & spec sheet",
  github: "Repo card & contribution heatmap matrix",
  tokyo_night: "Activity bar & split explorer tree",
  dracula: "Neovim Lua buffer & Telescope floating",
  catppuccin: "Cozy macOS window & pastel pill bento",
  nord: "Arctic Swiss ledger & frost spectrum",
  gruvbox: "Retro TUI box frame & VU block gauges",
  monokai: "Sublime tabs & live code minimap strip",
  one_dark: "Atom toolbar & right inspector dock",
};

const ACCENT_SWATCHES: readonly ColorSwatch[] = [
  { label: "Auto", value: "" },
  { label: "Soft Violet", value: "#c9b4fa" },
  { label: "Tokyo Blue", value: "#7aa2f7" },
  { label: "Dracula Purple", value: "#bd93f9" },
  { label: "Catppuccin", value: "#cba6f7" },
  { label: "Nord Frost", value: "#88c0d0" },
  { label: "Gruvbox Orange", value: "#fe8019" },
  { label: "Monokai Pink", value: "#ff6188" },
  { label: "One Dark Blue", value: "#61afef" },
  { label: "GitHub Blue", value: "#58a6ff" },
  { label: "Mint", value: "#2dd4bf" },
  { label: "Emerald", value: "#34d399" },
];

const BG_SWATCHES: readonly ColorSwatch[] = [
  { label: "Auto", value: "" },
  { label: "Transparent", value: "transparent" },
  { label: "Gradient", value: "gradient" },
  { label: "GitHub Dark", value: "#0d1117" },
  { label: "Tokyo Night", value: "#1a1b26" },
  { label: "Dracula", value: "#282a36" },
  { label: "Catppuccin", value: "#1e1e2e" },
  { label: "Nord Polar", value: "#2e3440" },
  { label: "Gruvbox Dark", value: "#282828" },
  { label: "Monokai", value: "#272822" },
  { label: "One Dark", value: "#282c34" },
  { label: "GitHub Light", value: "#f6f8fa" },
  { label: "Gruvbox Light", value: "#fbf1c7" },
  { label: "Pure White", value: "#ffffff" },
];

const WIDTH_PRESETS = [360, 460, 480, 640, 840] as const;

type EmbedTab = "markdown" | "html" | "picture" | "iframe" | "svgUrl" | "jsonUrl";

export function CardStudio({
  initialOrigin,
  demoUsername,
  demoDisplayName,
  ownerApiKeyEnabled,
  ownerUsername,
  feedbackUrl,
  initialLiveResult,
}: CardStudioProps) {
  const [username, setUsername] = useState("");
  const [options, setOptions] = useState<WakaCardOptions>(() => parseCardOptions({}));
  const [dataMode, setDataMode] = useState<"live" | "sample">(
    initialLiveResult.status === "ok" ? "live" : "sample",
  );
  const [previewTarget, setPreviewTarget] = useState<"react" | "svg">("react");
  const [backdrop, setBackdrop] = useState<"dark" | "light" | "checker">("dark");
  const [embedTab, setEmbedTab] = useState<EmbedTab>("markdown");
  const [copied, setCopied] = useState(false);
  const [displayNameDraft, setDisplayNameDraft] = useState("");
  const [titleDraft, setTitleDraft] = useState("");
  const [widthDraft, setWidthDraft] = useState<string | null>(null);

  const trimmedUsername = username.trim();
  const hasCustomUsername = trimmedUsername.length > 0;
  const activeUsername = hasCustomUsername ? trimmedUsername : demoUsername;
  const cleanActiveUsername = sanitizeUsername(activeUsername);
  const isOwnerWithApiKey = Boolean(
    ownerApiKeyEnabled &&
      ownerUsername &&
      cleanActiveUsername &&
      cleanActiveUsername.toLowerCase() === ownerUsername.toLowerCase(),
  );

  const availableRanges = useMemo(
    () => getAvailableRanges(options.source, isOwnerWithApiKey),
    [options.source, isOwnerWithApiKey],
  );
  const effectiveOptions = useMemo(
    () => (!availableRanges.includes(options.range) ? { ...options, range: "auto" as const } : options),
    [availableRanges, options],
  );

  const { result: liveResult, loading } = useWakaStats(
    activeUsername,
    effectiveOptions,
    initialLiveResult,
    dataMode === "live",
    !hasCustomUsername ? demoDisplayName : undefined,
  );

  const activeTheme = getTheme(effectiveOptions.theme);
  const supported = useMemo(
    () => new Set<OptionName>(activeTheme.supportedParams),
    [activeTheme],
  );
  const widthBounds = THEME_WIDTHS[activeTheme.name as keyof typeof THEME_WIDTHS] ?? {
    min: 300,
    max: 600,
    default: 420,
  };

  const effectiveData = useMemo(() => {
    if (dataMode === "sample") {
      return buildDemoCardData(
        effectiveOptions,
        cleanActiveUsername ?? demoUsername,
        hasCustomUsername ? (cleanActiveUsername ?? trimmedUsername) : demoDisplayName,
      );
    }
    return liveResult.data;
  }, [
    cleanActiveUsername,
    dataMode,
    demoDisplayName,
    demoUsername,
    effectiveOptions,
    hasCustomUsername,
    liveResult.data,
    trimmedUsername,
  ]);

  const effectiveError = dataMode === "sample" ? undefined : liveResult.error;
  const size = activeTheme.measure(effectiveData, effectiveOptions, effectiveError);
  const PreviewCard = activeTheme.Component;

  const embed = useMemo(() => {
    try {
      return buildEmbed(initialOrigin, activeUsername, effectiveOptions, size);
    } catch {
      return buildEmbed(initialOrigin, demoUsername, effectiveOptions, size);
    }
  }, [activeUsername, demoUsername, effectiveOptions, initialOrigin, size]);

  const activeSnippet =
    embedTab === "markdown"
      ? embed.markdown
      : embedTab === "html"
        ? embed.html
        : embedTab === "picture"
          ? embed.picture
          : embedTab === "iframe"
            ? embed.iframe
            : embedTab === "svgUrl"
              ? embed.svgUrl
              : embed.jsonUrl;

  const setOpt = (name: OptionName, value: string) => {
    setCopied(false);
    setOptions((prev) => withOption(prev, name, value));
  };

  const selectTheme = (themeName: string) => {
    setCopied(false);
    setWidthDraft(null);
    const normalizedTheme = getTheme(themeName).name;
    const bounds = THEME_WIDTHS[normalizedTheme as keyof typeof THEME_WIDTHS];
    setOptions((prev) => {
      const prevBounds = THEME_WIDTHS[prev.theme as keyof typeof THEME_WIDTHS];
      let nextWidth = prev.width;
      if (normalizedTheme !== "badge" && bounds) {
        const wasThemeDefault =
          !prevBounds ||
          prev.width === prevBounds.default ||
          (prev.theme === "badge" && (prev.width === 460 || prev.width === 480));
        nextWidth = wasThemeDefault
          ? bounds.default
          : Math.min(bounds.max, Math.max(bounds.min, prev.width));
      }
      return {
        ...prev,
        theme: normalizedTheme,
        width: nextWidth,
      };
    });
  };

  const resetAll = () => {
    setCopied(false);
    setUsername("");
    setDisplayNameDraft("");
    setTitleDraft("");
    setWidthDraft(null);
    setOptions(parseCardOptions({}));
  };

  const copyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const HeroCard = getTheme("editorial").Component;
  const heroOptions = parseCardOptions({
    theme: "editorial",
    mode: "dark",
    width: "400",
    display_name: demoDisplayName,
  });

  const stageClass =
    backdrop === "dark"
      ? styles.stageDark
      : backdrop === "light"
        ? styles.stageLight
        : styles.stageChecker;

  return (
    <div className={styles.page}>
      {/* Canvas 1: Indigo Hero */}
      <section className={styles.heroBand}>
        <nav className={styles.navBar} aria-label="Primary">
          <a href="#top" className={styles.brandLink}>
            <img src="/brand/icon.svg" alt="" className={styles.brandIcon} />
            <span>Waka-TRACE</span>
          </a>
          <div className={styles.navLinks}>
            <a href="#studio">Card Studio</a>
            <a href="#guides">Setup Guide</a>
            <a
              href="https://github.com/LienThuan04/Waka-TRACE"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
          <a href="#studio" className={styles.heroPillBtn}>
            Open Studio
          </a>
        </nav>

        <div className={styles.heroInner}>
          <div>
            <span className={styles.heroEyebrow}>Telemetry Render &amp; Activity Coding Engine</span>
            <h1 className={styles.heroTitle}>
              Turn your coding pulse into an editorial README card.
            </h1>
            <p className={styles.heroLead}>
              Connect your WakaTime or Wakapi profile, pick from eighteen distinct layouts, and ship
              crisp zero-dependency SVG snapshots or live website embeds in seconds.
            </p>
            <a href="#studio" className={styles.heroPillBtn}>
              Build Your Card
            </a>
          </div>

          <div className={styles.heroShowcase} aria-hidden="true">
            <div className={styles.heroCardFrame}>
              <HeroCard
                data={initialLiveResult.status === "ok" ? initialLiveResult.data : DEMO_CARD_DATA}
                options={heroOptions}
                target="live"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Canvas 2: White Card Studio */}
      <section id="studio" className={styles.studioSection}>
        <div className={styles.container}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionDisplay}>Card Studio</h2>
            <p className={styles.sectionSub}>
              Configure your handle, choose a theme and style axes, preview dark/light outputs, and
              copy clean embed code.
            </p>
          </header>

          <div className={styles.studioGrid}>
            <div className={styles.controlsCol}>
              {/* 01 Identity & Source */}
              <div className={styles.panelCard}>
                <div className={styles.panelHeader}>
                  <h3 className={styles.panelTitle}>01 Identity &amp; Source</h3>
                  <span className={styles.panelHint}>WakaTime · Wakapi</span>
                </div>
                <div className={styles.fieldGrid}>
                  <div className={`${styles.field} ${styles.fieldFull}`}>
                    <label htmlFor="wt-username" className={styles.label}>
                      <span>Username or WakaTime User ID</span>
                      <span className={styles.labelMute}>Leading @ is stripped · no API key needed</span>
                    </label>
                    <input
                      id="wt-username"
                      type="text"
                      className={styles.textInput}
                      value={username}
                      onChange={(e) => {
                        const nextRaw = e.target.value;
                        setCopied(false);
                        setUsername(nextRaw);
                        const nextClean = sanitizeUsername(nextRaw.trim() || demoUsername);
                        const stillOwner = Boolean(
                          ownerApiKeyEnabled &&
                            ownerUsername &&
                            nextClean &&
                            nextClean.toLowerCase() === ownerUsername.toLowerCase(),
                        );
                        if (!stillOwner && options.range === "today") {
                          setOptions((prev) => withOption(prev, "range", "auto"));
                        }
                        if (nextRaw.trim() && sanitizeUsername(nextRaw) && dataMode === "sample") {
                          setDataMode("live");
                        }
                      }}
                      placeholder="e.g. torvalds or @your-wakatime-id"
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="wt-display-name" className={styles.label}>
                      <span>Display name</span>
                      <span className={styles.labelMute}>Optional</span>
                    </label>
                    <input
                      id="wt-display-name"
                      type="text"
                      className={styles.textInput}
                      value={displayNameDraft}
                      onChange={(e) => {
                        setDisplayNameDraft(e.target.value);
                        setOpt("display_name", e.target.value);
                      }}
                      placeholder="Optional custom name"
                    />
                  </div>

                  {supported.has("title") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-title" className={styles.label}>
                        <span>Card title</span>
                        <span className={styles.labelMute}>Optional</span>
                      </label>
                      <input
                        id="wt-title"
                        type="text"
                        className={styles.textInput}
                        value={titleDraft}
                        onChange={(e) => {
                          setTitleDraft(e.target.value);
                          setOpt("title", e.target.value);
                        }}
                        placeholder="Coding Activity"
                      />
                    </div>
                  )}

                  <div className={styles.field}>
                    <label htmlFor="wt-source" className={styles.label}>
                      <span>Provider</span>
                    </label>
                    <select
                      id="wt-source"
                      className={styles.selectInput}
                      value={effectiveOptions.source}
                      onChange={(e) => {
                        const nextSrc = e.target.value;
                        setCopied(false);
                        setOptions((prev) => {
                          const updated = withOption(prev, "source", nextSrc);
                          return nextSrc === "wakapi" && updated.range === "today"
                            ? withOption(updated, "range", "auto")
                            : updated;
                        });
                      }}
                    >
                      {SOURCE_CHOICES.map((src) => (
                        <option key={src} value={src}>
                          {src === "wakatime" ? "WakaTime (Public API)" : "Wakapi (Compat API)"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="wt-range" className={styles.label}>
                      <span>Time range</span>
                      <span className={styles.labelMute}>
                        {isOwnerWithApiKey && effectiveOptions.source === "wakatime"
                          ? "Owner API key enabled"
                          : "Public stats ranges"}
                      </span>
                    </label>
                    <select
                      id="wt-range"
                      className={styles.selectInput}
                      value={effectiveOptions.range}
                      onChange={(e) => setOpt("range", e.target.value)}
                    >
                      {availableRanges.map((r) => (
                        <option key={r} value={r}>
                          {r === "auto" ? "auto (profile default)" : r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 02 Themes */}
              <div className={`${styles.panelCard} ${styles.panelSoft}`}>
                <div className={styles.panelHeader}>
                  <h3 className={styles.panelTitle}>02 Pick a Theme</h3>
                  <span className={styles.panelHint}>{THEME_NAMES.length} layouts</span>
                </div>
                <div className={styles.themeGrid}>
                  {THEME_NAMES.map((name) => {
                    const isSelected = activeTheme.name === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => selectTheme(name)}
                        className={
                          isSelected
                            ? `${styles.themeTile} ${styles.themeTileActive}`
                            : styles.themeTile
                        }
                      >
                        <span className={styles.themeTileName}>{getTheme(name).label}</span>
                        <span className={styles.themeTileDesc}>{THEME_BLURBS[name] ?? name}</span>
                      </button>
                    );
                  })}
                  <a
                    href={feedbackUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.soonTile}
                  >
                    <span className={styles.soonTag}>SOON</span>
                    <span className={styles.themeTileName}>Coming soon</span>
                    <span className={styles.themeTileDesc}>Suggest a theme or feature</span>
                  </a>
                </div>
              </div>

              {/* 03 Style & Layout */}
              <div className={styles.panelCard}>
                <div className={styles.panelHeader}>
                  <h3 className={styles.panelTitle}>03 Style &amp; Visibility</h3>
                  <span className={styles.panelHint}>Filtered for {activeTheme.label}</span>
                </div>

                <div className={styles.fieldGrid}>
                  <div className={styles.field}>
                    <label htmlFor="wt-mode" className={styles.label}>
                      <span>Mode</span>
                    </label>
                    <select
                      id="wt-mode"
                      className={styles.selectInput}
                      value={options.mode}
                      onChange={(e) => setOpt("mode", e.target.value)}
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                    </select>
                  </div>

                  {supported.has("chart_style") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-chart" className={styles.label}>
                        <span>Chart style</span>
                      </label>
                      <select
                        id="wt-chart"
                        className={styles.selectInput}
                        value={options.chart_style}
                        onChange={(e) => setOpt("chart_style", e.target.value)}
                      >
                        {CHART_STYLES.map((cs) => (
                          <option key={cs} value={cs}>
                            {cs}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {supported.has("lang_icon") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-lang-icon" className={styles.label}>
                        <span>Language icons</span>
                      </label>
                      <select
                        id="wt-lang-icon"
                        className={styles.selectInput}
                        value={options.lang_icon}
                        onChange={(e) => setOpt("lang_icon", e.target.value)}
                      >
                        {LANG_ICONS.map((li) => (
                          <option key={li} value={li}>
                            {li === "svg" ? "SVG logos (fallback to dot)" : "Default dot"}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {supported.has("width") && (
                    <div className={`${styles.field} ${styles.fieldFull}`}>
                      <label htmlFor="wt-width" className={styles.label}>
                        <span>Card width ({widthBounds.min}–{widthBounds.max}px)</span>
                        <span className={styles.labelMute}>{options.width}px</span>
                      </label>
                      <div className={styles.widthRow}>
                        <input
                          id="wt-width"
                          type="range"
                          min={widthBounds.min}
                          max={widthBounds.max}
                          step={10}
                          className={styles.rangeInput}
                          value={options.width}
                          onChange={(e) => {
                            setWidthDraft(null);
                            setOpt("width", e.target.value);
                          }}
                        />
                        <input
                          type="number"
                          aria-label="Width in pixels"
                          min={widthBounds.min}
                          max={widthBounds.max}
                          step={10}
                          className={styles.widthNumberInput}
                          value={widthDraft ?? String(options.width)}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setWidthDraft(raw);
                            const parsed = Number.parseInt(raw, 10);
                            if (
                              Number.isFinite(parsed) &&
                              parsed >= widthBounds.min &&
                              parsed <= widthBounds.max
                            ) {
                              setOpt("width", String(parsed));
                            }
                          }}
                          onBlur={() => {
                            if (widthDraft !== null) {
                              setOpt("width", widthDraft);
                              setWidthDraft(null);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && widthDraft !== null) {
                              setOpt("width", widthDraft);
                              setWidthDraft(null);
                            }
                          }}
                        />
                      </div>
                      <div className={styles.widthQuickRow}>
                        {WIDTH_PRESETS.filter(
                          (preset) => preset >= widthBounds.min && preset <= widthBounds.max,
                        ).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            className={
                              options.width === preset
                                ? `${styles.widthQuickBtn} ${styles.widthQuickBtnActive}`
                                : styles.widthQuickBtn
                            }
                            onClick={() => {
                              setWidthDraft(null);
                              setOpt("width", String(preset));
                            }}
                          >
                            {preset}px
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {supported.has("radius") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-radius" className={styles.label}>
                        <span>Radius</span>
                        <span className={styles.labelMute}>{options.radius}px</span>
                      </label>
                      <input
                        id="wt-radius"
                        type="range"
                        min={0}
                        max={activeTheme.name === "badge" ? 16 : 48}
                        step={2}
                        className={styles.rangeInput}
                        value={options.radius}
                        onChange={(e) => setOpt("radius", e.target.value)}
                      />
                    </div>
                  )}

                  {supported.has("pattern") && (
                    <PatternControl
                      pattern={options.pattern}
                      patternColor={options.pattern_color}
                      patternOpacity={options.pattern_opacity}
                      patternScale={options.pattern_scale}
                      onPatternChange={(next) => setOpt("pattern", next)}
                      onColorChange={(next) => setOpt("pattern_color", next)}
                      onOpacityChange={(next) => setOpt("pattern_opacity", String(next))}
                      onScaleChange={(next) => setOpt("pattern_scale", String(next))}
                      onReset={() => {
                        setCopied(false);
                        setOptions((prev) => {
                          let next = withOption(prev, "pattern", "none");
                          next = withOption(next, "pattern_color", "");
                          next = withOption(next, "pattern_opacity", "20");
                          return withOption(next, "pattern_scale", "100");
                        });
                      }}
                    />
                  )}

                  {supported.has("border") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-border" className={styles.label}>
                        <span>Border</span>
                      </label>
                      <select
                        id="wt-border"
                        className={styles.selectInput}
                        value={options.border}
                        onChange={(e) => setOpt("border", e.target.value)}
                      >
                        {BORDERS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {supported.has("font") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-font" className={styles.label}>
                        <span>Font</span>
                      </label>
                      <select
                        id="wt-font"
                        className={styles.selectInput}
                        value={options.font}
                        onChange={(e) => setOpt("font", e.target.value)}
                      >
                        {FONTS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {supported.has("max_langs") && (
                    <div className={styles.field}>
                      <label htmlFor="wt-max-langs" className={styles.label}>
                        <span>Max languages</span>
                        <span className={styles.labelMute}>{options.max_langs}</span>
                      </label>
                      <input
                        id="wt-max-langs"
                        type="range"
                        min={1}
                        max={8}
                        className={styles.rangeInput}
                        value={options.max_langs}
                        onChange={(e) => setOpt("max_langs", e.target.value)}
                      />
                    </div>
                  )}

                  {supported.has("max_projects") && !options.hide_projects && (
                    <div className={styles.field}>
                      <label htmlFor="wt-max-projects" className={styles.label}>
                        <span>Max projects</span>
                        <span className={styles.labelMute}>{options.max_projects}</span>
                      </label>
                      <input
                        id="wt-max-projects"
                        type="range"
                        min={1}
                        max={5}
                        className={styles.rangeInput}
                        value={options.max_projects}
                        onChange={(e) => setOpt("max_projects", e.target.value)}
                      />
                    </div>
                  )}

                  {supported.has("bg") && (
                    <ColorControl
                      id="wt-bg"
                      label="Background color"
                      value={options.bg}
                      fallbackPickerHex={options.mode === "dark" ? "#1b1938" : "#ffffff"}
                      allowTransparent
                      swatches={BG_SWATCHES}
                      placeholder="Auto, hex (#161b22), or transparent"
                      onChange={(next) => setOpt("bg", next)}
                    />
                  )}

                  {supported.has("accent") && (
                    <ColorControl
                      id="wt-accent"
                      label="Accent color"
                      value={options.accent}
                      fallbackPickerHex={options.mode === "dark" ? "#c9b4fa" : "#1b1938"}
                      swatches={ACCENT_SWATCHES}
                      placeholder="Auto or hex (#c9b4fa)"
                      onChange={(next) => setOpt("accent", next)}
                    />
                  )}

                  {supported.has("gradient") &&
                    (options.bg === "gradient" ||
                      options.border === "gradient" ||
                      GRADIENT_PATTERNS.includes(options.pattern) ||
                      options.theme === "glass" ||
                      options.theme === "mesh" ||
                      options.gradient.length >= 2) && (
                      <GradientControl
                        stops={options.gradient}
                        angle={options.gradient_angle}
                        onStopsChange={(nextStops) =>
                          setOpt("gradient", nextStops.map((s) => s.replace(/^#/, "")).join("-"))
                        }
                        onAngleChange={(nextAngle) => setOpt("gradient_angle", String(nextAngle))}
                        onReset={() => {
                          setCopied(false);
                          setOptions((prev) => {
                            const next = withOption(prev, "gradient", "");
                            return withOption(next, "gradient_angle", "135");
                          });
                        }}
                      />
                    )}
                </div>

                {/* Show on card switches */}
                <div className={styles.toggleGrid}>
                  {(
                    [
                      ["animated", "Animations", false],
                      ["hide_header", "Header", true],
                      ["hide_total", "Total time", true],
                      ["hide_daily_avg", "Daily average", true],
                      ["hide_best_day", "Best day", true],
                      ["hide_langs", "Languages", true],
                      ["hide_projects", "Projects", true],
                      ["hide_editors", "Editors", true],
                      ["hide_os", "Operating system", true],
                      ["hide_categories", "Categories", true],
                      ["hide_percent", "Percentages", true],
                      ["hide_other", 'Include "Other"', true],
                    ] as const
                  )
                    .filter(([key]) => supported.has(key))
                    .map(([key, label, isHideFlag]) => {
                      const rawBool = options[key] as boolean;
                      const isShown = isHideFlag ? !rawBool : rawBool;
                      const nextValue = isHideFlag ? String(isShown) : String(!isShown);
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={isShown}
                          onClick={() => setOpt(key, nextValue)}
                          className={
                            isShown
                              ? `${styles.toggleBtn} ${styles.toggleBtnOn}`
                              : styles.toggleBtn
                          }
                        >
                          <span>{label}</span>
                          <span className={styles.togglePill}>{isShown ? "ON" : "OFF"}</span>
                        </button>
                      );
                    })}
                </div>

                {dataMode === "live" &&
                  !effectiveError &&
                  effectiveOptions.source === "wakatime" &&
                  ((!options.hide_projects && effectiveData.projects.length === 0) ||
                    (!options.hide_best_day && !effectiveData.bestDay) ||
                    (effectiveOptions.range !== "auto" &&
                      effectiveOptions.range !== "today" &&
                      effectiveData.range !== effectiveOptions.range)) && (
                    <p
                      style={{
                        margin: "12px 0 0",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        backgroundColor: "rgba(21, 85, 85, 0.08)",
                        border: "1px solid rgba(21, 85, 85, 0.22)",
                        fontSize: "12px",
                        lineHeight: "17px",
                        color: "#3e3c3a",
                      }}
                    >
                      <strong>WakaTime Public API note:</strong>{" "}
                      {effectiveOptions.range !== "auto" &&
                      effectiveOptions.range !== "today" &&
                      effectiveData.range !== effectiveOptions.range
                        ? `WakaTime locks public "/stats/{range}" requests to your profile's configured public range (${effectiveData.rangeLabel}). `
                        : ""}
                      {!options.hide_projects && effectiveData.projects.length === 0
                        ? 'WakaTime public "/stats" does not expose project breakdowns (only "today" via plugin API key or Wakapi returns range projects). '
                        : ""}
                      {!options.hide_best_day && !effectiveData.bestDay
                        ? 'This range payload has no "best_day" record from WakaTime. '
                        : ""}
                      Switch to <strong>Sample Data</strong> to preview how every range and section renders.
                    </p>
                  )}
              </div>
            </div>

            {/* Sticky Preview + Embed Panel */}
            <aside className={styles.previewCol} aria-label="Preview and embed output">
              <div className={styles.previewCard}>
                <div className={styles.previewToolbar}>
                  <div className={styles.pillRow} role="group" aria-label="Data source mode">
                    <button
                      type="button"
                      className={
                        dataMode === "live"
                          ? `${styles.pillTab} ${styles.pillTabActive}`
                          : styles.pillTab
                      }
                      onClick={() => setDataMode("live")}
                    >
                      Live API
                    </button>
                    <button
                      type="button"
                      className={
                        dataMode === "sample"
                          ? `${styles.pillTab} ${styles.pillTabActive}`
                          : styles.pillTab
                      }
                      onClick={() => {
                        setDataMode("sample");
                        setPreviewTarget("react");
                      }}
                    >
                      Sample Data
                    </button>
                  </div>

                  <div className={styles.pillRow} role="group" aria-label="Render target">
                    <button
                      type="button"
                      className={
                        previewTarget === "react"
                          ? `${styles.pillTab} ${styles.pillTabActive}`
                          : styles.pillTab
                      }
                      onClick={() => setPreviewTarget("react")}
                    >
                      Card
                    </button>
                    <button
                      type="button"
                      className={
                        previewTarget === "svg"
                          ? `${styles.pillTab} ${styles.pillTabActive}`
                          : styles.pillTab
                      }
                      onClick={() => {
                        setDataMode("live");
                        setPreviewTarget("svg");
                      }}
                    >
                      SVG URL
                    </button>
                  </div>
                </div>

                <div className={styles.previewToolbar}>
                  <div className={styles.pillRow} role="group" aria-label="Stage backdrop">
                    {(["dark", "light", "checker"] as const).map((bgName) => (
                      <button
                        key={bgName}
                        type="button"
                        className={
                          backdrop === bgName
                            ? `${styles.pillTab} ${styles.pillTabActive}`
                            : styles.pillTab
                        }
                        onClick={() => setBackdrop(bgName)}
                      >
                        {bgName}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`${styles.previewStage} ${stageClass}`}>
                  {previewTarget === "svg" && dataMode === "live" ? (
                    <img
                      src={embed.svgUrl.replace(/^https?:\/\/[^/]+/, "")}
                      alt={`${effectiveData.displayName} coding activity SVG preview`}
                      width={size.width}
                      height={size.height}
                      style={{ width: `${size.width}px`, height: `${size.height}px`, display: "block" }}
                    />
                  ) : (
                    <PreviewCard
                      data={effectiveData}
                      options={effectiveOptions}
                      error={effectiveError}
                      target="live"
                    />
                  )}
                </div>

                <div className={styles.previewMeta}>
                  <span>
                    {activeTheme.label} · {size.width}×{size.height}px
                  </span>
                  <span>{loading && dataMode === "live" ? "Refreshing…" : options.mode}</span>
                </div>

                {dataMode === "sample" && initialLiveResult.status === "empty" && (
                  <p className={styles.noticeBanner}>
                    Showing rich sample metrics while your new WakaTime public window finishes
                    aggregating its first completed day. Switch to <strong>Live API</strong>{" "}
                    anytime to inspect live stats.
                  </p>
                )}

                <div
                  className={styles.pillRow}
                  style={{ marginTop: "16px" }}
                  role="tablist"
                  aria-label="Embed code format"
                >
                  {(
                    [
                      ["markdown", "Markdown"],
                      ["html", "HTML"],
                      ["picture", "Picture"],
                      ["iframe", "Live iframe"],
                      ["svgUrl", "SVG URL"],
                      ["jsonUrl", "JSON"],
                    ] as const
                  ).map(([tabId, label]) => (
                    <button
                      key={tabId}
                      type="button"
                      role="tab"
                      aria-selected={embedTab === tabId}
                      className={
                        embedTab === tabId
                          ? `${styles.pillTab} ${styles.pillTabActive}`
                          : styles.pillTab
                      }
                      onClick={() => setEmbedTab(tabId)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <pre className={styles.embedBox}>
                  <code>{activeSnippet}</code>
                </pre>

                <div className={styles.actionRow}>
                  <button type="button" className={styles.primaryBtn} onClick={copyEmbed}>
                    {copied ? "Copied!" : "Copy Embed"}
                  </button>
                  <button type="button" className={styles.outlineBtn} onClick={resetAll}>
                    Reset
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Soft alternating guide cards */}
      <section id="guides" className={styles.guideBand}>
        <div className={styles.container}>
          <div className={styles.guideGrid}>
            <article className={styles.guideCard}>
              <h3 className={styles.guideTitle}>Enable WakaTime Public Stats</h3>
              <p className={styles.guideBody}>
                In WakaTime Settings → Profile, check both{" "}
                <strong>Display code time publicly</strong> and{" "}
                <strong>Display languages, editors, os, categories publicly</strong>. No API key is
                needed for public profiles.
              </p>
            </article>
            <article className={styles.guideCard}>
              <h3 className={styles.guideTitle}>Built for GitHub Camo</h3>
              <p className={styles.guideBody}>
                Every SVG snapshot bundles inline icons, CSS charts, and Linguist colors with zero
                remote image fetches—keeping payloads compact and fast under GitHub&apos;s Camo
                proxy.
              </p>
            </article>
            <article className={styles.guideCard}>
              <h3 className={styles.guideTitle}>Live Website &amp; Portfolio Ready</h3>
              <p className={styles.guideBody}>
                Drop the auto-resizing <code>/live/[username]</code> iframe or consume{" "}
                <code>/api/[username]/stats</code> JSON directly in your personal portfolio.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Canvas 3: Closing Deep Teal Band */}
      <section className={styles.tealBand}>
        <div className={styles.tealInner}>
          <h2 className={styles.tealHeading}>
            Share your coding activity cleanly on GitHub READMEs and personal websites.
          </h2>
          <a
            href="https://github.com/LienThuan04/Waka-TRACE"
            target="_blank"
            rel="noreferrer"
            className={styles.tealBtn}
          >
            View on GitHub
          </a>
        </div>
      </section>

      {/* Light Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>Waka-TRACE · MIT License · LianHarman(LienThuan04)</span>
          <div className={styles.footerLinks}>
            <a href={feedbackUrl} target="_blank" rel="noreferrer">
              Suggest a theme or feature
            </a>
            <a
              href="https://github.com/LienThuan04/Waka-TRACE/wiki"
              target="_blank"
              rel="noreferrer"
            >
              Wiki
            </a>
            <a
              href="https://github.com/LienThuan04/Waka-TRACE"
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
