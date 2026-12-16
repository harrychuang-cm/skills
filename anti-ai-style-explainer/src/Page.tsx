import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { DROP, INK, MUTED, PAPER, SANS, SERIF } from "./theme";

type PageProps = {
  readonly badge: string;
  readonly title: string;
  readonly tone: "drop" | "ink";
  readonly style?: CSSProperties;
  readonly children: ReactNode;
};

export const Page = ({ badge, title, tone, style, children }: PageProps) => {
  const accent = tone === "drop" ? DROP : INK;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PAPER,
        color: INK,
        fontFamily: SANS,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 14,
          backgroundColor: INK,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 56,
          top: 32,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            border: `3px solid ${accent}`,
            color: accent,
            fontSize: 28,
            fontWeight: 700,
            lineHeight: 1,
            padding: "8px 12px",
          }}
        >
          {badge}
        </div>
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 52,
            fontWeight: 700,
            lineHeight: 1.1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginLeft: "auto",
            fontSize: 24,
            fontWeight: 700,
            color: MUTED,
          }}
        >
          anti-ai-style
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 56,
          top: 112,
          bottom: 32,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
