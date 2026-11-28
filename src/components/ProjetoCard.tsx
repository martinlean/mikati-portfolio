import Image from "next/image";
import Link from "next/link";
import { ROTULO_FUNCAO, ROTULO_SEGMENTO } from "@/content/taxonomia";
import type { Projeto } from "@/content/types";
import { AInserir } from "./AInserir";
import { ehVertical, proporcaoCss } from "./midia";

/** Card: capa real + título + categoria curta + papel (só se confirmado). Sem tarjas sobre a mídia. */
export function ProjetoCard({ projeto, prioridade = false }: { projeto: Projeto; prioridade?: boolean }) {
  const capa = projeto.coverImage ?? projeto.posterImage;
  const proporcao = projeto.coverAspectRatio ?? projeto.videoAspectRatio;
  const categoria = projeto.segments.map((s) => ROTULO_SEGMENTO[s]).join(" · ");
  const papel = projeto.roles.map((r) => ROTULO_FUNCAO[r]).join(", ");

  return (
    <article className={ehVertical(proporcao) ? "mx-auto w-full max-w-sm" : ""}>
      <Link href={`/projetos/${projeto.slug}`} className="group block">
        <div className="relative overflow-hidden bg-ui-surface" style={{ aspectRatio: proporcaoCss(proporcao) }}>
          {capa ? (
            <Image
              src={capa.src}
              alt={projeto.coverAlt ?? ""}
              fill
              priority={prioridade}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-[450ms] ease-editorial group-hover:scale-[1.02]"
            />
          ) : (
            <AInserir rotulo="Capa do projeto" className="h-full" />
          )}
        </div>
        <h3 className="mt-4 text-xl font-medium group-hover:text-brand-white">{projeto.title}</h3>
      </Link>
      <p className="mt-1 text-sm text-ui-muted">
        {categoria}
        {papel && <span> — {papel}</span>}
      </p>
    </article>
  );
}
