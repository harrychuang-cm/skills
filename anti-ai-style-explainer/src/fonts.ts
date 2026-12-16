import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

loadFont({
  family: "Noto Sans TC",
  url: staticFile("fonts/NotoSansTC-500-0.woff2"),
  weight: "500",
  format: "woff2",
});

loadFont({
  family: "Noto Sans TC",
  url: staticFile("fonts/NotoSansTC-700-0.woff2"),
  weight: "700",
  format: "woff2",
});

loadFont({
  family: "Noto Serif TC",
  url: staticFile("fonts/NotoSerifTC-700-0.woff2"),
  weight: "700",
  format: "woff2",
});
