"use client";

import type { TypographyAsset, FontAsset, HeadingStyle, BodyStyle } from "@/src/types";

const SOURCE_LABELS: Record<FontAsset["source"], string> = {
  "google-fonts": "Google Fonts",
  typekit: "Typekit",
  "self-hosted": "Self-hosted",
  system: "System",
};

const SOURCE_STYLES: Record<FontAsset["source"], string> = {
  "google-fonts": "bg-blue-50 text-blue-700 border-blue-200",
  typekit: "bg-purple-50 text-purple-700 border-purple-200",
  "self-hosted": "bg-emerald-50 text-emerald-700 border-emerald-200",
  system: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

function styleToString(style: { fontFamily?: string; fontSize?: string; fontWeight?: number }): string {
  const parts: string[] = [];
  if (style.fontSize) parts.push(`font-size: ${style.fontSize}`);
  if (style.fontWeight !== undefined) parts.push(`font-weight: ${style.fontWeight}`);
  if (style.fontFamily) parts.push(`font-family: ${style.fontFamily}`);
  return parts.join("; ");
}

function FontRow({ font }: { font: FontAsset }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 border-b border-neutral-100 last:border-0">
      <div className="min-w-0 flex-1">
        <div className="font-mono text-sm text-neutral-900 truncate">{font.family}</div>
        <div className="text-xs text-neutral-500 mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
          {font.weights && font.weights.length > 0 && (
            <span>weights: {font.weights.join(", ")}</span>
          )}
          {font.url && (
            <a
              href={font.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-400 hover:text-neutral-600 underline truncate"
            >
              {font.url}
            </a>
          )}
        </div>
      </div>
      <span
        className={`text-[10px] font-medium px-2 py-0.5 rounded border uppercase tracking-wider shrink-0 ${SOURCE_STYLES[font.source]}`}
      >
        {SOURCE_LABELS[font.source]}
      </span>
    </div>
  );
}

function StyleSample({
  label,
  style,
  text,
  sizeOverride,
}: {
  label: string;
  style: HeadingStyle | BodyStyle;
  text: string;
  sizeOverride?: string;
}) {
  const cssStyle: React.CSSProperties = {};
  if (style.fontFamily) cssStyle.fontFamily = style.fontFamily;
  if (style.fontWeight !== undefined) cssStyle.fontWeight = style.fontWeight;
  cssStyle.fontSize = sizeOverride ?? style.fontSize ?? "1rem";

  return (
    <div className="space-y-1.5">
      <div className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">
        {label}
      </div>
      <div style={cssStyle} className="text-neutral-900">
        {text}
      </div>
      <code className="text-[10px] text-neutral-400 font-mono block truncate">
        {styleToString(style)}
      </code>
    </div>
  );
}

export function TypographyDisplay({ typography }: { typography: TypographyAsset }) {
  const { fonts, styles } = typography;
  const hasFonts = fonts.length > 0;
  const hasStyles = !!(styles.h1 || styles.h2 || styles.body);

  if (!hasFonts && !hasStyles) return null;

  return (
    <div>
      <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wider mb-3">
        Typography
      </h3>

      {hasFonts && (
        <div className="mb-5">
          <div className="text-xs font-medium text-neutral-700 mb-1.5">
            Fonts ({fonts.length})
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-1">
            {fonts.map((font, i) => (
              <FontRow key={`${font.family}-${i}`} font={font} />
            ))}
          </div>
        </div>
      )}

      {hasStyles && (
        <div className="space-y-4">
          {styles.h1 && (
            <StyleSample label="H1" style={styles.h1} text="The quick brown fox" sizeOverride="2rem" />
          )}
          {styles.h2 && (
            <StyleSample label="H2" style={styles.h2} text="The quick brown fox" sizeOverride="1.5rem" />
          )}
          {styles.body && (
            <StyleSample label="Body" style={styles.body} text="The quick brown fox jumps over the lazy dog." />
          )}
        </div>
      )}
    </div>
  );
}
