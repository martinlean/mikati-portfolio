import type { FiltroPublico, Formato, Funcao, Segmento } from "./taxonomia";

export type { FiltroPublico, Formato, Funcao, Segmento } from "./taxonomia";

export type StatusProjeto = "rascunho" | "publicado";

export type ProvedorVideo = "youtube" | "vimeo" | "mux" | "cloudflare-stream";

/** Proporções aceitas para capa e vídeo (o enquadramento original é preservado). */
export type Proporcao = "16:9" | "4:5" | "9:16" | "1:1" | "4:3" | "21:9";

/** Imagem servida de /public ou de domínio liberado em next.config. */
export interface Imagem {
  src: string;
  width: number;
  height: number;
}

/** Entidade Projeto (PRD 11). Campos desconhecidos ficam `null`/vazios — nunca inventados. */
export interface Projeto {
  title: string;
  /** Único. Vira /projetos/[slug]. */
  slug: string;
  status: StatusProjeto;
  featured: boolean;
  /** Ordem editorial manual (menor primeiro). Não ordenar por data. */
  order: number;
  /** Exibido só se `clientDisplayApproved`. */
  clientName: string | null;
  year: number | null;
  segments: Segmento[];
  formats: Formato[];
  /** Somente funções confirmadas por Bernardo. */
  roles: Funcao[];
  /** Um projeto pode estar em mais de um filtro sem duplicar a página. */
  publicFilterGroup: FiltroPublico[];
  shortDescription: string | null;
  /** Parágrafos do contexto do case. */
  story: string[];
  coverImage: Imagem | null;
  coverAlt: string | null;
  coverAspectRatio: Proporcao | null;
  videoProvider: ProvedorVideo | null;
  videoId: string | null;
  posterImage: Imagem | null;
  videoAspectRatio: Proporcao | null;
  /** Flag editorial: direitos de uso conferidos por um humano. */
  rightsApproved: boolean;
  /** Flag editorial: cliente autorizou aparecer pelo nome. */
  clientDisplayApproved: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  /** Fonte de trabalhos do inventário (P01…P13), para agrupar produções do mesmo cliente. */
  portfolioSourceId?: string;
  /** Só administração — nunca renderizado. */
  permissionNotes?: string;
}
