import { site } from "@/config/site";

/**
 * Texto sugerido no PRD, ainda NÃO aprovado por Bernardo. Enquanto
 * NEXT_PUBLIC_MOSTRAR_REVISAO != "false", aparece uma marca discreta "proposta".
 */
export function Proposta({ children }: { children: React.ReactNode }) {
  return (
    <span data-proposta="">
      {children}
      {site.mostrarMarcasDeRevisao && (
        <span aria-hidden="true" title="Texto proposto no PRD, aguardando aprovação" className="ml-2 inline-block translate-y-[-0.4em] rounded-sm border border-brand-orange/50 px-1.5 py-0.5 align-middle font-sans text-[10px] leading-none font-medium tracking-widest text-brand-orange uppercase">
          proposta
        </span>
      )}
    </span>
  );
}
