import { loadFont } from "@remotion/google-fonts/Inter";
import { Easing } from "remotion";
import "./fonts";

const inter = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export const INTER = inter.fontFamily;
export const SANS = '"Noto Sans TC", "PingFang TC", sans-serif';
export const SERIF = '"Noto Serif TC", "Songti TC", serif';

export const PAPER = "#f3eee6";
export const PAPER_DEEP = "#e4dccf";
export const INK = "#1c1915";
export const MUTED = "#5c564c";
export const UP = "#b42318";
export const DOWN = "#1d6b45";
export const KEEP = "#1d6b45";
export const DROP = "#9d1c1c";
export const BAR = "#cfc6b8";

export const AI_GRADIENT =
  "linear-gradient(145deg, #4f46e5 0%, #7c3aed 52%, #c084fc 100%)";

export const EASE = {
  easing: Easing.bezier(0.16, 1, 0.3, 1),
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
