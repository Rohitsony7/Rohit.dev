// The site's accent changes on every visit: violet, emerald, magenta, lime, in turn.
// public/accent.js picks it before first paint; this module reads and switches it.

export type AccentName = "violet" | "emerald" | "magenta" | "lime";

export const accents: Record<AccentName, { label: string; slab: string }> = {
  violet: { label: "Violet", slab: "#5326ff" },
  emerald: { label: "Emerald", slab: "#077a50" },
  magenta: { label: "Magenta", slab: "#ff1478" },
  lime: { label: "Lime", slab: "#b6ea14" },
};
export const order: AccentName[] = ["violet", "emerald", "magenta", "lime"];
const KEY = "rds-accent";

export function accentName(): AccentName {
  const v = document.documentElement.dataset.accent as AccentName | undefined;
  return v && v in accents ? v : "violet";
}
export const accentNow = () => accents[accentName()];

/** Move to the next accent now, remember it, and tell listeners (the 3D stack). */
export function nextAccent() {
  const next = order[(order.indexOf(accentName()) + 1) % order.length];
  document.documentElement.dataset.accent = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: the colour still changes for this visit */
  }
  window.dispatchEvent(new CustomEvent("accent-change", { detail: next }));
  return next;
}

export type Slab = { color: string; metalness: number; roughness: number; clearcoat?: number };

/** Hero stack, top to bottom, same order as the services. */
export const paperSlabs = (top: string): Slab[] => [
  { color: top, metalness: 0, roughness: 0.2, clearcoat: 1 },
  { color: "#f3f1ec", metalness: 0, roughness: 0.45, clearcoat: 0.6 },
  { color: "#16161a", metalness: 0.2, roughness: 0.25, clearcoat: 1 },
  { color: "#e9e6df", metalness: 0, roughness: 0.45, clearcoat: 0.6 },
  { color: "#d9d9de", metalness: 1, roughness: 0.12 },
];
