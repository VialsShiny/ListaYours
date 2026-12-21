import { ImageResponse } from "next/og";
import { voice } from "@/content/voice";

export const alt = voice.brand;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#f2f2f2";
const ACCENT = "#ff6b5f";

/**
 * Share banner: the mark from public/logo.svg (same geometry, dark-theme colours), the
 * wordmark and the tagline on the ink background.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 72,
        padding: "0 120px",
        background: "#121212",
        color: INK,
        fontFamily: "sans-serif",
      }}
    >
      <svg viewBox="0 0 120 104" width="300" height="260">
        <g fill={INK}>
          <rect x="28" y="50" width="64" height="44" rx="3" />
          <rect x="22" y="36" width="76" height="14" rx="2" />
        </g>
        <g fill={ACCENT}>
          <rect x="56" y="36" width="8" height="58" />
          <path d="M60 32C42 20 46 2 60 12C74 2 78 20 60 32Z" />
        </g>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
        <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -2 }}>{`${voice.brand}.`}</div>
        <div style={{ fontSize: 36, lineHeight: 1.3, color: "#c9c9c9" }}>{voice.description}</div>
      </div>
    </div>,
    size,
  );
}
