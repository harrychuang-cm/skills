import type { CSSProperties, ReactNode } from "react";
import { Interactive, type InteractivitySchema } from "remotion";
import { AfterScreen } from "../AfterScreen";
import { BeforeScreen } from "../BeforeScreen";
import { Page } from "../Page";
import { DROP, INK } from "../theme";

type SceneCompareProps = {
  readonly title: string;
  readonly removed: string;
  readonly replaced: string;
  readonly style?: CSSProperties;
};

const Column = ({
  label,
  color,
  children,
}: {
  readonly label: string;
  readonly color: string;
  readonly children: ReactNode;
}) => {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ fontSize: 32, fontWeight: 700, color }}>{label}</div>
      <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
    </div>
  );
};

const SceneCompareInner = ({
  title,
  removed,
  replaced,
  style,
}: SceneCompareProps) => {
  return (
    <Page badge="對照" title={title} tone="ink" style={style}>
      <div
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ flex: 1, minHeight: 0, display: "flex", gap: 28 }}>
          <Column label="去掉前" color={DROP}>
            <BeforeScreen marked={false} />
          </Column>
          <Column label="換成後" color={INK}>
            <AfterScreen />
          </Column>
        </div>
        <div style={{ flexShrink: 0 }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: DROP }}>
            {removed}
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 32,
              fontWeight: 700,
              color: INK,
            }}
          >
            {replaced}
          </div>
        </div>
      </div>
    </Page>
  );
};

const sceneCompareSchema = {
  title: {
    type: "text-content",
    default: "前後放在一起看",
    description: "標題",
  },
  removed: {
    type: "text-content",
    default: "去掉：背景漸層、置中口號、三張等寬卡、emoji、圓角陰影、假人名",
    description: "拿掉的",
  },
  replaced: {
    type: "text-content",
    default: "換成：自選股列表。台積電、聯發科、鴻海、長榮、欣興",
    description: "換成的",
  },
} as const satisfies InteractivitySchema;

export const SceneCompare = Interactive.withSchema({
  Component: SceneCompareInner,
  componentName: "<SceneCompare>",
  schema: sceneCompareSchema,
  wrapInSequence: true,
});
