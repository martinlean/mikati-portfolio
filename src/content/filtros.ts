import type { FiltroPublico, Projeto } from "./types";

/** Puro e sem o catálogo: pode ir para o cliente sem levar rascunhos no bundle. */
export function filtrarPorGrupo(lista: Projeto[], grupo: FiltroPublico | null): Projeto[] {
  return grupo ? lista.filter((p) => p.publicFilterGroup.includes(grupo)) : lista;
}
