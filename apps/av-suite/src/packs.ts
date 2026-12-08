import { equipmentLabPack } from '../../equipment-lab/src/pack';
import type { PackDef } from "../../shared/av-console/pack";
import { videoPack } from "../../av-video/src/pack";
import { audioPack } from "../../av-audio/src/pack";
import { showControlPack } from "../../show-control/src/pack";
import { showOpsPack } from "../../show-ops/src/pack";
import { frontOfficePack } from "../../front-office/src/pack";
import { shopPack } from "../../the-shop/src/pack";
import { infrastructurePack } from "../../infrastructure/src/pack";
import { lightingPack } from "../../av-lighting/src/pack";
import { calculatorPack } from "../../av-calculator/src/pack";

/* All native Rail identities expose individual, in-process panels. */
export const PACKS: PackDef[] = [videoPack, audioPack, showControlPack, showOpsPack, frontOfficePack, shopPack, infrastructurePack, lightingPack, calculatorPack, equipmentLabPack];

/* Standalone tools are links, never panel choices. Keep this catalog for
   recovery links in old layouts; their documents and storage stay untouched. */
export type Specialist = { id: string; label: string; description: string; consoleId?: string; fallbackHref: string; minW: number; minH: number };
export const SPECIALISTS: Specialist[] = [
  { id: "throwline", label: "Throwline", description: "Projector throw, fit, brightness and multi-projector layouts with Stage 3D.", fallbackHref: "ProjectorThrow/", minW: 5, minH: 4 },
  { id: "led-wall-calculator", label: "LED Wall Calculator", description: "Cabinet layout, native raster, processor ports and power planning.", fallbackHref: "led-wall-calculator.html", minW: 4, minH: 4 },
  { id: "teleprompter", label: "Teleprompter", description: "Scripts, cues, remote mode, rundown and read view.", fallbackHref: "teleprompter.html", minW: 4, minH: 3 },
  { id: "show-timer", label: "Show Timer", description: "Countdown, count up, clock, stage view and warnings.", fallbackHref: "show-timer.html", minW: 3, minH: 2 },
  { id: "cue-sheet", label: "Cue Sheet", description: "Cue lists with layered playback, monitor output and capture inputs.", fallbackHref: "cue-sheet.html", minW: 4, minH: 3 },
  { id: "pixelforge", label: "PixelForge", description: "Vector, text and image editing for show graphics and overlays.", fallbackHref: "pixelforge/", minW: 5, minH: 4 },
  { id: "stageplotter", label: "StagePlotter", description: "Room layouts with screens, cameras, speakers, mics, power and cable paths.", fallbackHref: "stage-plot.html", minW: 5, minH: 4 },
];

type Registry = { tools?: { id: string; href: string }[]; consoles?: { id: string; icon?: string[] }[]; guides?: { id: string; name: string; href: string; blurb?: string; keywords?: string[]; external?: boolean }[]; featuredPanels?: string[] };
declare global { interface Window { SBD_REGISTRY?: Registry } }

/* Chooser tile icons, keyed by group name. A department uses the icon the Rail
   already shows for it (js/sbd-registry.js); the two groups without a Rail
   identity carry their own. */
const EXTRA_GROUP_ICONS: Record<string, string[]> = {
  "Show tools": ["M4 4h16v16H4z", "M8 9h8", "M8 13h5"],
};
export function groupIcons(registry: Registry | undefined = typeof window === "undefined" ? undefined : window.SBD_REGISTRY, packs: Pick<PackDef, "label" | "consoleId">[] = PACKS): Record<string, string[]> {
  const icons: Record<string, string[]> = { ...EXTRA_GROUP_ICONS };
  for (const pack of packs) {
    const icon = registry?.consoles?.find(entry => entry.id === pack.consoleId)?.icon;
    if (icon?.length) icons[pack.label] = icon;
  }
  return icons;
}

/* Only a same-site relative path from the registry is used ("pixelforge/",
   "stage-plot.html?x=1"). Anything with a scheme, a host ("//host"), a
   backslash or a parent step falls back to the built-in path. */
const SAFE_PATH = /^(?:\.?\/)?(?![/\\])(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_\-./]*(?:[?#][^\s\\]*)?$/;
export function safeToolPath(href: unknown): string | null {
  if (typeof href !== "string" || !href || href.length > 200 || !SAFE_PATH.test(href)) return null;
  const path = href.replace(/^\.?\//, "");
  if (path.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(path)) return null;
  return `/${path}`;
}
export function specialistHref(tool: Specialist) {
  const registered = typeof window === "undefined" ? undefined : window.SBD_REGISTRY?.tools?.find(entry => entry.id === tool.id)?.href;
  return safeToolPath(registered) || `/${tool.fallbackHref.replace(/^\.?\//, "")}`;
}
