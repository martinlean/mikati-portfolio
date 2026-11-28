import { projetos } from "./projetos";
import type { Projeto } from "./types";

export * from "./taxonomia";
export { filtrarPorGrupo } from "./filtros";
export type * from "./types";

/** Um projeto só tem mídia quando há capa real ou vídeo identificado. */
export function temMidia(p: Projeto): boolean {
  return Boolean(p.coverImage) || Boolean(p.videoProvider && p.videoId);
}

/** Regra única de publicação: status publicado + direitos conferidos + título + mídia. */
export function estaPublicado(p: Projeto): boolean {
  return p.status === "publicado" && p.rightsApproved && p.title.trim() !== "" && temMidia(p);
}

function porOrdem(a: Projeto, b: Projeto): number {
  return a.order - b.order;
}

/** Projetos visíveis ao público, em ordem editorial. Hoje (tudo em rascunho) devolve []. */
export function getPublishedProjects(): Projeto[] {
  return projetos.filter(estaPublicado).sort(porOrdem);
}

export function getFeaturedProjects(limite = 6): Projeto[] {
  return getPublishedProjects()
    .filter((p) => p.featured)
    .slice(0, limite);
}

/** Busca só entre publicados: rascunho nunca tem página pública. */
export function getPublishedProjectBySlug(slug: string): Projeto | null {
  return getPublishedProjects().find((p) => p.slug === slug) ?? null;
}

/** Vizinhos para a navegação anterior/próximo da página do case. */
export function getVizinhos(slug: string): { anterior: Projeto | null; proximo: Projeto | null } {
  const lista = getPublishedProjects();
  const i = lista.findIndex((p) => p.slug === slug);
  if (i < 0 || lista.length < 2) return { anterior: null, proximo: null };
  return {
    anterior: lista[(i - 1 + lista.length) % lista.length],
    proximo: lista[(i + 1) % lista.length],
  };
}

/** Nome do cliente só quando autorizado. */
export function clienteVisivel(p: Projeto): string | null {
  return p.clientDisplayApproved ? p.clientName : null;
}
