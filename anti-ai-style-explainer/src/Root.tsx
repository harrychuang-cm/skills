import { Composition, Folder } from "remotion";
import { Explainer } from "./Explainer";
import { SceneAfter } from "./scenes/SceneAfter";
import { SceneBefore } from "./scenes/SceneBefore";
import { SceneCompare } from "./scenes/SceneCompare";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="Explainer"
        component={Explainer}
        durationInFrames={1350}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Scenes">
        <Composition
          id="Before"
          component={SceneBefore}
          durationInFrames={420}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            title: "先標出要拿掉的",
          }}
        />
        <Composition
          id="After"
          component={SceneAfter}
          durationInFrames={450}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            title: "再寫上換成什麼",
          }}
        />
        <Composition
          id="Compare"
          component={SceneCompare}
          durationInFrames={480}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            title: "前後放在一起看",
            removed:
              "去掉：背景漸層、置中口號、三張等寬卡、emoji、圓角陰影、假人名",
            replaced: "換成：自選股列表。台積電、聯發科、鴻海、長榮、欣興",
          }}
        />
      </Folder>
    </>
  );
};
