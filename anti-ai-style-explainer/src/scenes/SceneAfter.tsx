import type { CSSProperties } from "react";
import {
  Interactive,
  interpolate,
  useCurrentFrame,
  type InteractivitySchema,
} from "remotion";
import { AfterScreen } from "../AfterScreen";
import { Page } from "../Page";
import { appearAt, changes, kindColor } from "../changes";
import { DROP, EASE, MUTED, SANS } from "../theme";

type SceneAfterProps = {
  readonly title: string;
  readonly style?: CSSProperties;
};

const SceneAfterInner = ({ title, style }: SceneAfterProps) => {
  const frame = useCurrentFrame();

  return (
    <Page badge="換成後" title={title} tone="ink" style={style}>
      <div style={{ height: "100%", display: "flex", gap: 32 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <AfterScreen />
        </div>
        <div
          style={{
            width: 500,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 6,
          }}
        >
          {changes.map((item, index) => {
            const at = appearAt(index);
            return (
              <div
                key={item.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  height: 78,
                  opacity: interpolate(frame, [at, at + 8], [0, 1], EASE),
                  translate: interpolate(
                    frame,
                    [at, at + 10],
                    ["18px 0px", "0px 0px"],
                    EASE,
                  ),
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    flexShrink: 0,
                    border: `3px solid ${DROP}`,
                    color: DROP,
                    fontFamily: SANS,
                    fontWeight: 700,
                    fontSize: 24,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.n}
                </div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 500,
                    color: MUTED,
                  }}
                >
                  {item.from}
                </div>
                <div style={{ fontSize: 28, color: MUTED }}>→</div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 700,
                    color: kindColor(item.kind),
                  }}
                >
                  {item.to}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Page>
  );
};

const sceneAfterSchema = {
  title: {
    type: "text-content",
    default: "再寫上換成什麼",
    description: "標題",
  },
} as const satisfies InteractivitySchema;

export const SceneAfter = Interactive.withSchema({
  Component: SceneAfterInner,
  componentName: "<SceneAfter>",
  schema: sceneAfterSchema,
  wrapInSequence: true,
});
