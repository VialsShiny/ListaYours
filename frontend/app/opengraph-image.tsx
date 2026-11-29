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
        <g fill="none" stroke={INK} strokeWidth="12">
          <path d="M18 12V68H52" />
          <path d="M64 12L82 38L100 12M82 38V68" />
        </g>
        <g fill="#121212" stroke="#121212" strokeWidth="8" strokeLinejoin="round">
          <rect x="46" y="66" width="32" height="28" rx="2" />
          <rect x="42" y="54" width="40" height="12" rx="2" />
        </g>
        <g fill={INK}>
          <rect x="46" y="66" width="32" height="28" rx="2" />
          <rect x="42" y="54" width="40" height="12" rx="2" />
        </g>
        <g fill={ACCENT}>
          <rect x="59" y="54" width="6" height="40" />
          <path d="M62 54C52 50 48 42 56 42c4 0 6 6 6 12 0-6 2-12 6-12 8 0 4 8-6 12Z" />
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
