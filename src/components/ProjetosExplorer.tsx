"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
// Importa só taxonomia e filtro puro: o catálogo (com rascunhos) não vai para o bundle do cliente.
import { filtrarPorGrupo } from "@/content/filtros";
import { BOTOES_FILTRO, ehFiltroPublico, type FiltroPublico } from "@/content/taxonomia";
import type { Projeto } from "@/content/types";
import { EstadoVazio } from "./EstadoVazio";
import { ProjetoCard } from "./ProjetoCard";

/** Filtros por botões, sem recarregar a página; estado compartilhável em ?categoria=. */
export function ProjetosExplorer({ projetos }: { projetos: Projeto[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const bruto = params.get("categoria");
  const atual: FiltroPublico | null = ehFiltroPublico(bruto) ? bruto : null;
  const visiveis = useMemo(() => filtrarPorGrupo(projetos, atual), [projetos, atual]);

  function escolher(valor: FiltroPublico | null) {
    const novos = new URLSearchParams(params.toString());
    if (valor) novos.set("categoria", valor);
    else novos.delete("categoria");
    const qs = novos.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return <ProjetosVisao projetos={projetos} visiveis={visiveis} atual={atual} escolher={escolher} />;
}

/**
 * Parte visual, também usada como fallback do Suspense no HTML estático (estado "Todos"),
 * para o estado vazio e os filtros já virem no primeiro HTML.
 */
export function ProjetosVisao({
  projetos,
  visiveis = projetos,
  atual = null,
  escolher,
}: {
  projetos: Projeto[];
  visiveis?: Projeto[];
  atual?: FiltroPublico | null;
  escolher?: (valor: FiltroPublico | null) => void;
}) {
  const rotuloAtual = BOTOES_FILTRO.find((b) => b.valor === atual)?.rotulo ?? "Todos";

  return (
    <>
      <div role="group" aria-label="Filtrar projetos por categoria" className="-mx-4 mb-12 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {BOTOES_FILTRO.map((b) => {
            const selecionado = b.valor === atual;
            return (
              <li key={b.rotulo}>
                <button
                  type="button"
                  aria-pressed={selecionado}
                  onClick={() => escolher?.(b.valor)}
                  className={`rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors duration-150 ${
                    selecionado
                      ? "border-brand-cream bg-brand-cream text-brand-charcoal"
                      : "border-brand-cream/25 text-brand-cream/80 hover:border-brand-cream hover:text-brand-white"
                  }`}
                >
                  {b.rotulo}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p aria-live="polite" className="sr-only">
        {`${visiveis.length} ${visiveis.length === 1 ? "projeto" : "projetos"} em ${rotuloAtual}`}
      </p>

      {projetos.length === 0 ? (
        <EstadoVazio />
      ) : visiveis.length === 0 ? (
        <EstadoVazio
          titulo="Nada publicado nesta categoria"
          texto="Ainda não há trabalhos publicados neste filtro. Veja todos os projetos ou fale comigo."
        />
      ) : (
        <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {visiveis.map((p, i) => (
            <li key={p.slug} className={i === 0 ? "md:col-span-2" : undefined}>
              <ProjetoCard projeto={p} prioridade={i === 0} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
