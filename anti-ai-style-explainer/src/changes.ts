import { DROP, INK } from "./theme";

export type ChangeKind = "drop" | "swap";

export const changes = [
  { n: "1", from: "背景漸層", to: "拿掉", kind: "drop" },
  { n: "2", from: "置中口號", to: "改成自選股", kind: "swap" },
  { n: "3", from: "三張等寬卡", to: "改成列表", kind: "swap" },
  { n: "4", from: "emoji 圖示", to: "拿掉", kind: "drop" },
  { n: "5", from: "圓角加陰影", to: "改成細線", kind: "swap" },
  { n: "6", from: "假人名", to: "改成台積電", kind: "swap" },
] as const;

export const appearAt = (index: number) => 18 + index * 28;

export const kindColor = (kind: ChangeKind): string => {
  switch (kind) {
    case "drop":
      return DROP;
    case "swap":
      return INK;
    default: {
      const neverKind: never = kind;
      return neverKind;
    }
  }
};
