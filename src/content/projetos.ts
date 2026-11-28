/**
 * Catálogo de projetos (substituto editorial temporário do CMS — PRD 14).
 *
 * Os 13 itens vêm de docs/projetos-rascunho.json (curadoria do titular) e entram TODOS como
 * RASCUNHO: sem mídia, sem funções, sem direitos confirmados. Para publicar um, veja o README
 * ("Como publicar um projeto").
 */
import rascunho from "../../docs/projetos-rascunho.json";
import { FILTRO_DO_SEGMENTO, SEGMENTOS, ehFiltroPublico, type Segmento } from "./taxonomia";
import type { Projeto } from "./types";

function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function ehSegmento(valor: unknown): valor is Segmento {
  return typeof valor === "string" && (SEGMENTOS as readonly string[]).includes(valor);
}

const rascunhos: Projeto[] = rascunho.sources.map((fonte, indice) => {
  const segments = ehSegmento(fonte.segment) ? [fonte.segment] : [];
  const filtro = ehFiltroPublico(fonte.filterGroup)
    ? fonte.filterGroup
    : segments[0]
      ? FILTRO_DO_SEGMENTO[segments[0]]
      : null;

  return {
    title: fonte.editorialName,
    slug: slugify(fonte.editorialName),
    status: "rascunho",
    featured: false,
    order: indice + 1,
    clientName: null,
    year: null,
    segments,
    formats: [],
    roles: [],
    publicFilterGroup: filtro ? [filtro] : [],
    shortDescription: null,
    story: [],
    coverImage: null,
    coverAlt: null,
    coverAspectRatio: null,
    videoProvider: null,
    videoId: null,
    posterImage: null,
    videoAspectRatio: null,
    rightsApproved: false,
    clientDisplayApproved: false,
    seoTitle: null,
    seoDescription: null,
    portfolioSourceId: fonte.id,
    permissionNotes: fonte.notes,
  } satisfies Projeto;
});

/**
 * Todos os projetos, rascunhos incluídos. Para publicar, copie um item aqui embaixo
 * com os dados reais, ou edite o rascunho correspondente (ver README).
 */
export const projetos: Projeto[] = [...rascunhos];
