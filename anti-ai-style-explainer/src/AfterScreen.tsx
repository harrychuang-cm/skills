import { BAR, DOWN, INK, MUTED, PAPER_DEEP, UP } from "./theme";

type Tone = "up" | "down" | "flat";

const toneColor = (tone: Tone): string => {
  switch (tone) {
    case "up":
      return UP;
    case "down":
      return DOWN;
    case "flat":
      return INK;
    default: {
      const neverTone: never = tone;
      return neverTone;
    }
  }
};

const rows: readonly {
  readonly name: string;
  readonly code: string;
  readonly price: string;
  readonly change: string;
  readonly tone: Tone;
}[] = [
  {
    name: "台積電",
    code: "2330",
    price: "1,085",
    change: "+12.00",
    tone: "up",
  },
  {
    name: "聯發科",
    code: "2454",
    price: "1,420",
    change: "-28.00",
    tone: "down",
  },
  { name: "鴻海", code: "2317", price: "198.5", change: "+1.50", tone: "up" },
  { name: "長榮", code: "2603", price: "178.0", change: "0.00", tone: "flat" },
  { name: "欣興", code: "3037", price: "142.5", change: "-6.50", tone: "down" },
];

export const AfterScreen = () => {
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
          height: 64,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
          borderBottom: `2px solid ${INK}`,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 700 }}>自選股</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>
          <span style={{ color: UP }}>紅漲</span>
          <span style={{ color: MUTED, margin: "0 6px" }}>·</span>
          <span style={{ color: DOWN }}>綠跌</span>
        </div>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          padding: "0 18px",
        }}
      >
        {rows.map((row) => (
          <div
            key={row.code}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 12,
              borderBottom: `1px solid ${BAR}`,
              fontSize: 26,
              fontWeight: 500,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <div style={{ flex: 1, fontWeight: 700 }}>{row.name}</div>
            <div style={{ width: 72, textAlign: "right", color: MUTED }}>
              {row.code}
            </div>
            <div style={{ width: 110, textAlign: "right" }}>{row.price}</div>
            <div
              style={{
                width: 110,
                textAlign: "right",
                fontWeight: 700,
                color: toneColor(row.tone),
              }}
            >
              {row.change}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
