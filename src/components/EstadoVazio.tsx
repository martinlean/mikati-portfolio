import Link from "next/link";
import { botaoSecundario } from "./estilos";

/** Estado vazio elegante: o acervo está em curadoria (nenhum projeto publicado ainda). */
export function EstadoVazio({
  titulo = "Projetos em curadoria",
  texto = "Os trabalhos estão sendo selecionados e revisados antes de entrar no ar. Enquanto isso, fale direto comigo.",
  comCta = true,
}: {
  titulo?: string;
  texto?: string;
  comCta?: boolean;
}) {
  return (
    <div role="status" className="relative border border-brand-cream/10 bg-brand-charcoal px-6 py-20 text-center sm:px-12">
      {/* Cantoneiras: detalhe editorial pontual (PRD 4.1, regra 3). */}
      <span aria-hidden="true" className="absolute top-4 left-4 h-5 w-5 border-t-2 border-l-2 border-brand-orange" />
      <span aria-hidden="true" className="absolute right-4 bottom-4 h-5 w-5 border-r-2 border-b-2 border-brand-orange" />
      <h2 className="text-3xl font-medium uppercase sm:text-5xl">{titulo}</h2>
      <p className="mx-auto mt-5 max-w-xl text-ui-muted">{texto}</p>
      {comCta && (
        <Link href="/contato" className={`${botaoSecundario} mt-8`}>
          Iniciar projeto
        </Link>
      )}
    </div>
  );
}
