import type { CSSProperties } from "react";
import {
  Interactive,
  interpolate,
  useCurrentFrame,
  type InteractivitySchema,
} from "remotion";
import { BeforeScreen } from "../BeforeScreen";
import { Page } from "../Page";
import { appearAt, changes } from "../changes";
import { DROP, EASE, SANS } from "../theme";

type SceneBeforeProps = {
  readonly title: string;
  readonly style?: CSSProperties;
};

const SceneBeforeInner = ({ title, style }: SceneBeforeProps) => {
  const frame = useCurrentFrame();

  return (
    <Page badge="去掉前" title={title} tone="drop" style={style}>
      <div style={{ height: "100%", display: "flex", gap: 32 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <BeforeScreen marked />
        </div>
        <div
          style={{
            width: 420,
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
                  gap: 14,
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
                <div style={{ fontSize: 40, fontWeight: 700 }}>{item.from}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Page>
  );
};

const sceneBeforeSchema = {
  title: {
    type: "text-content",
    default: "先標出要拿掉的",
    description: "標題",
  },
} as const satisfies InteractivitySchema;

export const SceneBefore = Interactive.withSchema({
  Component: SceneBeforeInner,
  componentName: "<SceneBefore>",
  schema: sceneBeforeSchema,
  wrapInSequence: true,
});
