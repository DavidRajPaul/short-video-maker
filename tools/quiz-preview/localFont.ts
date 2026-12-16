// Preview-only stand-in for @remotion/google-fonts: loads the same font files from the bundle's public dir.
import { continueRender, delayRender, staticFile } from "remotion";
const make = (family: string, file: string) => () => {
  if (typeof document !== "undefined" && !document.getElementById("pf-" + file)) {
    const h = delayRender("font " + family);
    const face = new FontFace(family, `url(${staticFile("fonts/" + file)}) format("woff2")`, { weight: "100 900" });
    face.load().then(f => { (document.fonts as any).add(f); continueRender(h); }).catch(() => continueRender(h));
    const tag = document.createElement("meta"); tag.id = "pf-" + file; document.head.appendChild(tag);
  }
  return { fontFamily: family } as any;
};
export const loadPlayfair = make("Playfair Display", "playfair.woff2");
export const loadMontserrat = make("Montserrat", "montserrat.woff2");
