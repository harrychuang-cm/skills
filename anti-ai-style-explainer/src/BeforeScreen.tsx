import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { appearAt } from "./changes";
import {
  AI_GRADIENT,
  DROP,
  EASE,
  INK,
  INTER,
  PAPER,
  PAPER_DEEP,
  SANS,
} from "./theme";

const cards = [
  { mark: "⚡", title: "快速啟動", body: "幾分鐘內上線" },
  { mark: "🚀", title: "智慧成長", body: "數據驅動決定" },
  { mark: "✨", title: "一站整合", body: "所有工具都在這裡" },
] as const;

const Pin = ({
  n,
  at,
  style,
}: {
  readonly n: string;
  readonly at: number;
  readonly style?: CSSProperties;
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        zIndex: 2,
        width: 40,
        height: 40,
        border: `3px solid ${DROP}`,
        backgroundColor: PAPER,
        color: DROP,
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 22,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: interpolate(frame, [at, at + 6], [0, 1], EASE),
        scale: interpolate(frame, [at, at + 8], [0.86, 1], {
          ...EASE,
          output: "perceptual-scale",
        }),
        ...style,
      }}
    >
      {n}
    </div>
  );
};

export const BeforeScreen = ({ marked }: { readonly marked: boolean }) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        border: `2px solid ${INK}`,
        backgroundColor: "#ffffff",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: 40,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          backgroundColor: PAPER_DEEP,
          borderBottom: `2px solid ${INK}`,
          fontSize: 18,
          fontWeight: 500,
        }}
      >
        src/pages/Home.tsx
      </div>
      <div
        style={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          background: AI_GRADIENT,
          color: "#ffffff",
          fontFamily: `${INTER}, ${SANS}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px 22px",
        }}
      >
        {marked ? (
          <Pin n="1" at={appearAt(0)} style={{ top: 16, right: 16 }} />
        ) : null}
        <div style={{ position: "relative" }}>
          {marked ? (
            <Pin n="2" at={appearAt(1)} style={{ top: 2, left: -54 }} />
          ) : null}
          <div style={{ fontSize: 34, fontWeight: 700, textAlign: "center" }}>
            一站式賦能你的工作流程
          </div>
          <div
            style={{ marginTop: 4, fontSize: 16, opacity: 0.88, textAlign: "center" }}
          >
            Seamlessly manage your workflow
          </div>
        </div>
        <div
          style={{
            position: "relative",
            marginTop: 52,
            width: "100%",
            height: 196,
            display: "flex",
            gap: 14,
          }}
        >
          {marked ? (
            <Pin
              n="3"
              at={appearAt(2)}
              style={{ top: -46, left: "50%", marginLeft: -20 }}
            />
          ) : null}
          {cards.map((card, index) => (
            <div
              key={card.title}
              style={{
                position: "relative",
                flex: 1,
                backgroundColor: "#ffffff",
                color: "#312e81",
                borderRadius: 28,
                border: "1px solid #e0e7ff",
                boxShadow: "0 16px 28px rgba(17, 12, 70, 0.5)",
                padding: "16px 12px",
                textAlign: "center",
                fontFamily: SANS,
              }}
            >
              {marked && index === 2 ? (
                <Pin n="5" at={appearAt(4)} style={{ right: 10, bottom: 10 }} />
              ) : null}
              <div style={{ position: "relative", display: "inline-block" }}>
                {marked && index === 0 ? (
                  <Pin n="4" at={appearAt(3)} style={{ top: -6, left: -50 }} />
                ) : null}
                <div style={{ fontSize: 26, lineHeight: 1 }}>{card.mark}</div>
              </div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 700 }}>
                {card.title}
              </div>
              <div style={{ marginTop: 4, fontSize: 16, color: "#6b7280" }}>
                {card.body}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            position: "relative",
            marginTop: 18,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: SANS,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            JD
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>John Doe</div>
            <div style={{ fontSize: 13, opacity: 0.8 }}>Product Designer</div>
          </div>
          {marked ? (
            <Pin n="6" at={appearAt(5)} style={{ top: -4, left: "100%", marginLeft: 10 }} />
          ) : null}
        </div>
      </div>
    </div>
  );
};
