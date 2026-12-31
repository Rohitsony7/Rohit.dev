// Colour directions for the hero stack. Each entry is one slab, top to bottom,
// in the same order as the services.
export type Slab = {
  color: string;
  metalness: number;
  roughness: number;
  clearcoat?: number;
  transmission?: number;
};

export type Look = "mono" | "signal" | "midnight" | "kiln" | "paper";

export const slabs: Record<Exclude<Look, "mono">, Slab[]> = {
  signal: [
    { color: "#2337ff", metalness: 0, roughness: 0.18, clearcoat: 1 },
    { color: "#ff4b1f", metalness: 0, roughness: 0.18, clearcoat: 1 },
    { color: "#2ee59d", metalness: 0, roughness: 0.18, clearcoat: 1 },
    { color: "#0d0d12", metalness: 0.2, roughness: 0.22, clearcoat: 1 },
    { color: "#ff9bd2", metalness: 0, roughness: 0.18, clearcoat: 1 },
  ],
  midnight: [
    { color: "#3a63c9", metalness: 0.9, roughness: 0.2 },
    { color: "#1f7a66", metalness: 0.85, roughness: 0.24 },
    { color: "#e2c08a", metalness: 1, roughness: 0.16 },
    { color: "#5a2557", metalness: 0.5, roughness: 0.3, clearcoat: 0.8 },
    { color: "#c8754b", metalness: 1, roughness: 0.22 },
  ],
  paper: [
    { color: "#1233ff", metalness: 0, roughness: 0.2, clearcoat: 1 },
    { color: "#f3f1ec", metalness: 0, roughness: 0.45, clearcoat: 0.6 },
    { color: "#16161a", metalness: 0.2, roughness: 0.25, clearcoat: 1 },
    { color: "#e9e6df", metalness: 0, roughness: 0.45, clearcoat: 0.6 },
    { color: "#d9d9de", metalness: 1, roughness: 0.12 },
  ],
  kiln: [
    { color: "#b8432a", metalness: 0, roughness: 0.55, clearcoat: 0.35 },
    { color: "#2f3d73", metalness: 0, roughness: 0.45, clearcoat: 0.6 },
    { color: "#e3a58c", metalness: 0, roughness: 0.6, clearcoat: 0.2 },
    { color: "#5c6b3a", metalness: 0, roughness: 0.55, clearcoat: 0.35 },
    { color: "#3a2418", metalness: 0, roughness: 0.4, clearcoat: 0.7 },
  ],
};

export function currentLook(): Look {
  const v = document.documentElement.dataset.look;
  return v === "signal" || v === "midnight" || v === "kiln" || v === "paper" ? v : "mono";
}
