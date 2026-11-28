import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContatoBotoes } from "@/components/ContatoBotoes";
import { VideoPlayer } from "@/components/VideoPlayer";
import { linkSublinhado } from "@/components/estilos";
import { proporcaoCss } from "@/components/midia";
import {
  ROTULO_FORMATO,
  ROTULO_FUNCAO,
  ROTULO_SEGMENTO,
  clienteVisivel,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getVizinhos,
} from "@/content";

type Props = { params: Promise<{ slug: string }> };

/** Só publicados viram página. Rascunho = 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPublishedProjectBySlug(slug);
  if (!p) return {};
  const imagem = p.coverImage ?? p.posterImage;
  return {
    title: p.seoTitle ?? p.title,
    description: p.seoDescription ?? p.shortDescription ?? undefined,
    alternates: { canonical: `/projetos/${p.slug}` },
    openGraph: imagem ? { images: [{ url: imagem.src, width: imagem.width, height: imagem.height }] } : undefined,
  };
}

export default async function ProjetoPage({ params }: Props) {
  const { slug } = await params;
  const p = getPublishedProjectBySlug(slug);
  if (!p) notFound();

  const cliente = clienteVisivel(p);
  const { anterior, proximo } = getVizinhos(p.slug);
  const meta = [p.year?.toString(), p.segments.map((s) => ROTULO_SEGMENTO[s]).join(" · "), cliente].filter(Boolean);

  return (
    <article>
      <header className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-10">
        <p className="mb-4 text-xs tracking-[0.25em] text-ui-muted uppercase">{meta.join(" — ")}</p>
        <h1 className="text-5xl leading-none font-medium uppercase sm:text-7xl">{p.title}</h1>
        {p.shortDescription && <p className="mt-6 max-w-2xl text-lg text-brand-cream/90">{p.shortDescription}</p>}
      </header>

      <section aria-label="Assista" className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-10">
        {p.videoProvider && p.videoId ? (
          <VideoPlayer projeto={p} />
        ) : p.coverImage ? (
          <div className="relative overflow-hidden bg-ui-surface" style={{ aspectRatio: proporcaoCss(p.coverAspectRatio) }}>
            <Image src={p.coverImage.src} alt={p.coverAlt ?? ""} fill priority sizes="100vw" className="object-cover" />
          </div>
        ) : null}
      </section>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-10">
        {p.story.length > 0 && (
          <section aria-labelledby="contexto">
            <h2 id="contexto" className="mb-4 text-xs tracking-[0.25em] text-ui-muted uppercase">
              Contexto
            </h2>
            <div className="space-y-4 text-brand-cream/90">
              {p.story.map((par, i) => (
                <p key={i}>{par}</p>
              ))}
            </div>
          </section>
        )}
        {(p.roles.length > 0 || p.formats.length > 0) && (
          <section aria-labelledby="participacao">
            <h2 id="participacao" className="mb-4 text-xs tracking-[0.25em] text-ui-muted uppercase">
              Minha participação
            </h2>
            {p.roles.length > 0 && <p>{p.roles.map((r) => ROTULO_FUNCAO[r]).join(", ")}</p>}
            {p.formats.length > 0 && (
              <p className="mt-2 text-sm text-ui-muted">{p.formats.map((f) => ROTULO_FORMATO[f]).join(" · ")}</p>
            )}
          </section>
        )}
      </div>

      <section aria-labelledby="cta-projeto" className="border-t border-brand-cream/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10">
          <h2 id="cta-projeto" className="mb-8 text-3xl font-medium uppercase sm:text-5xl">
            Quero produzir algo assim
          </h2>
          <ContatoBotoes
            mensagem={`Olá, Bernardo! Vi o projeto "${p.title}" no site e quero produzir algo assim.`}
            assunto={`Projeto como "${p.title}"`}
          />
          {(anterior || proximo) && (
            <nav aria-label="Outros projetos" className="mt-14 flex justify-between gap-6 text-sm">
              {anterior && (
                <Link href={`/projetos/${anterior.slug}`} className={linkSublinhado}>
                  ← {anterior.title}
                </Link>
              )}
              {proximo && (
                <Link href={`/projetos/${proximo.slug}`} className={`${linkSublinhado} ml-auto`}>
                  {proximo.title} →
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </article>
  );
}
