import { AbsoluteFill, Series, useVideoConfig } from "remotion";
import { SceneAfter } from "./scenes/SceneAfter";
import { SceneBefore } from "./scenes/SceneBefore";
import { SceneCompare } from "./scenes/SceneCompare";
import { PAPER } from "./theme";

// 420 + 450 + 480 = 1350 frames = 45s at 30fps.
export const Explainer = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Series>
        <Series.Sequence name="Before" durationInFrames={420} premountFor={fps}>
          <SceneBefore premountFor={fps} title="先標出要拿掉的" />
        </Series.Sequence>
        <Series.Sequence name="After" durationInFrames={450} premountFor={fps}>
          <SceneAfter premountFor={fps} title="再寫上換成什麼" />
        </Series.Sequence>
        <Series.Sequence
          name="Compare"
          durationInFrames={480}
          premountFor={fps}
        >
          <SceneCompare
            premountFor={fps}
            title="前後放在一起看"
            removed="去掉：背景漸層、置中口號、三張等寬卡、emoji、圓角陰影、假人名"
            replaced="換成：自選股列表。台積電、聯發科、鴻海、長榮、欣興"
          />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
