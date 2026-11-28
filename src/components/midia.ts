import type { Proporcao } from "@/content/types";

export function proporcaoCss(p: Proporcao | null | undefined, padrao = "16 / 9"): string {
  return p ? p.replace(":", " / ") : padrao;
}

export function ehVertical(p: Proporcao | null | undefined): boolean {
  return p === "9:16" || p === "4:5";
}
