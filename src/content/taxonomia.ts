/**
 * Taxonomia do PRD (5.1 e 5.2). Três dimensões que NÃO se confundem:
 * segmento do cliente, formato do trabalho e função exercida.
 */

export const SEGMENTOS = [
  "educacao",
  "corporativo",
  "eventos",
  "automotivo",
  "imobiliario",
  "hotelaria",
  "arte-lifestyle",
  "casamentos",
] as const;
export type Segmento = (typeof SEGMENTOS)[number];

export const ROTULO_SEGMENTO: Record<Segmento, string> = {
  educacao: "Educação",
  corporativo: "Corporativo",
  eventos: "Eventos",
  automotivo: "Automotivo",
  imobiliario: "Imobiliário",
  hotelaria: "Hotelaria",
  "arte-lifestyle": "Arte & Tatuagem",
  casamentos: "Casamentos",
};

export const FORMATOS = [
  "filme-institucional",
  "branded-content",
  "conteudo-para-redes",
  "cobertura-de-eventos",
  "filme-automotivo",
  "tour-imobiliario",
  "filme-de-hotelaria",
  "filme-de-casamento",
  "making-of",
  "fotografia",
  "outro",
] as const;
export type Formato = (typeof FORMATOS)[number];

export const ROTULO_FORMATO: Record<Formato, string> = {
  "filme-institucional": "Filme institucional",
  "branded-content": "Branded content",
  "conteudo-para-redes": "Conteúdo para redes",
  "cobertura-de-eventos": "Cobertura de eventos",
  "filme-automotivo": "Filme automotivo",
  "tour-imobiliario": "Tour imobiliário",
  "filme-de-hotelaria": "Filme de hotelaria",
  "filme-de-casamento": "Filme de casamento",
  "making-of": "Making of",
  fotografia: "Fotografia",
  outro: "Outro",
};

/** Funções comprovadas por projeto. Não marcar sem confirmação do autor. */
export const FUNCOES = [
  "direcao-criativa",
  "planejamento",
  "roteiro",
  "captacao",
  "direcao-de-fotografia",
  "fotografia",
  "edicao",
  "colorizacao",
  "pos-producao",
] as const;
export type Funcao = (typeof FUNCOES)[number];

export const ROTULO_FUNCAO: Record<Funcao, string> = {
  "direcao-criativa": "Direção criativa",
  planejamento: "Planejamento",
  roteiro: "Roteiro",
  captacao: "Captação",
  "direcao-de-fotografia": "Direção de fotografia",
  fotografia: "Fotografia",
  edicao: "Edição",
  colorizacao: "Colorização",
  "pos-producao": "Pós-produção",
};

/** Os cinco grupos públicos (além de "Todos"), PRD 5.2. */
export const FILTROS_PUBLICOS = [
  "corporativo-educacao",
  "eventos",
  "automotivo",
  "imobiliario-hotelaria",
  "pessoas-lifestyle",
] as const;
export type FiltroPublico = (typeof FILTROS_PUBLICOS)[number];

/** Os seis botões de filtro, na ordem do PRD. `null` = Todos (sem ?categoria=). */
export const BOTOES_FILTRO: ReadonlyArray<{ valor: FiltroPublico | null; rotulo: string }> = [
  { valor: null, rotulo: "Todos" },
  { valor: "corporativo-educacao", rotulo: "Corporativo & Educação" },
  { valor: "eventos", rotulo: "Eventos" },
  { valor: "automotivo", rotulo: "Automotivo" },
  { valor: "imobiliario-hotelaria", rotulo: "Imobiliário & Hotelaria" },
  { valor: "pessoas-lifestyle", rotulo: "Pessoas & Lifestyle" },
];

/** Mapeamento padrão segmento → filtro público. Promover um segmento a filtro próprio muda só aqui. */
export const FILTRO_DO_SEGMENTO: Record<Segmento, FiltroPublico> = {
  educacao: "corporativo-educacao",
  corporativo: "corporativo-educacao",
  eventos: "eventos",
  automotivo: "automotivo",
  imobiliario: "imobiliario-hotelaria",
  hotelaria: "imobiliario-hotelaria",
  "arte-lifestyle": "pessoas-lifestyle",
  casamentos: "pessoas-lifestyle",
};

export function ehFiltroPublico(valor: unknown): valor is FiltroPublico {
  return typeof valor === "string" && (FILTROS_PUBLICOS as readonly string[]).includes(valor);
}
