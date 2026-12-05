import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Brand fonts: copied from brand/fonts into public/fonts (npm run assets).
export const fontsReady = Promise.all([
  loadFont({ family: "Barlow Condensed", url: staticFile("fonts/BarlowCondensed-Bold.ttf"), weight: "700" }),
  loadFont({ family: "Barlow Condensed", url: staticFile("fonts/BarlowCondensed-ExtraBold.ttf"), weight: "800" }),
  loadFont({ family: "Barlow Condensed", url: staticFile("fonts/BarlowCondensed-Black.ttf"), weight: "900" }),
  loadFont({ family: "Inter", url: staticFile("fonts/Inter-Variable.ttf"), weight: "100 900" }),
]);
