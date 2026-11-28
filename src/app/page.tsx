import Link from "next/link";
import { AInserir } from "@/components/AInserir";
import { CameraIntro } from "@/components/CameraIntro";
import { ContatoBotoes } from "@/components/ContatoBotoes";
import { EstadoVazio } from "@/components/EstadoVazio";
import { ProjetoCard } from "@/components/ProjetoCard";
import { Proposta } from "@/components/Proposta";
import { Secao } from "@/components/Secao";
import { botaoPrimario, botaoSecundario, linkSublinhado } from "@/components/estilos";
import { getFeaturedProjects } from "@/content";

export default function Home() {
  const destaques = getFeaturedProjects(6);

  return (
    <>
      {/* #intro — a animação da câmera ocupa este espaço; o texto abaixo continua legível sem ela. */}
      <section id="intro" aria-labelledby="intro-titulo" className="relative isolate overflow-hidden">
        <CameraIntro />
        <div className="mx-auto flex min-h-[calc(100svh-var(--header-h))] max-w-7xl flex-col justify-end px-4 pt-24 pb-16 sm:px-6 lg:px-10">
          <h1 id="intro-titulo" className="max-w-5xl text-5xl leading-[0.95] font-medium uppercase sm:text-7xl lg:text-8xl">
            <Proposta>Imagens com intenção.</Proposta>
          </h1>
          <p className="mt-6 text-sm tracking-[0.25em] text-ui-muted uppercase">
            <Proposta>Bernardo Micati · Filmmaker &amp; Editor</Proposta>
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/projetos" className={botaoPrimario}>
              Explorar projetos
            </Link>
            <Link href="/contato" className={botaoSecundario}>
              Iniciar projeto
            </Link>
          </div>
          <a href="#trabalhos" className="mt-16 self-start text-xs tracking-[0.25em] text-ui-muted uppercase hover:text-brand-cream">
            Rolar para os trabalhos ↓
          </a>
        </div>
      </section>

      <Secao id="trabalhos" numero="01" rotulo="Trabalhos selecionados" titulo="Trabalhos selecionados">
        {destaques.length === 0 ? (
          <EstadoVazio comCta={false} />
        ) : (
          <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {destaques.map((p, i) => (
              <li key={p.slug} className={i === 0 ? "md:col-span-2" : undefined}>
                <ProjetoCard projeto={p} />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-12">
          <Link href="/projetos" className={linkSublinhado}>
            Ver todos os projetos
          </Link>
        </p>
      </Secao>

      <Secao
        id="sobre"
        numero="02"
        rotulo="Sobre"
        titulo={<Proposta>A câmera registra. A direção dá sentido.</Proposta>}
      >
        <div className="grid gap-10 md:grid-cols-[5fr_7fr] md:items-start">
          <AInserir rotulo="Retrato ou frame real de bastidor de Bernardo" proporcao="4:5" />
          <div className="space-y-6 text-lg text-brand-cream/90">
            <AInserir rotulo="Texto em primeira pessoa (até 70 palavras), revisado por Bernardo" />
            <Link href="/sobre" className={linkSublinhado}>
              Sobre mim e meu processo
            </Link>
          </div>
        </div>
      </Secao>

      <Secao
        id="processo"
        numero="03"
        rotulo="Processo"
        titulo={<Proposta>Da ideia ao corte final.</Proposta>}
      >
        <div className="grid gap-10 md:grid-cols-2">
          <AInserir rotulo="Frame real de processo" proporcao="16:9" />
          <div className="space-y-6">
            <p className="text-2xl font-medium">
              <Proposta>Tecnologia acelera. Criatividade direciona.</Proposta>
            </p>
            <AInserir rotulo="Como Bernardo pensa e executa a imagem (direção, captação, edição) e o papel da tecnologia como apoio" />
            <AInserir rotulo="Exemplo real Bruto / Final (mesmo vídeo-base)" proporcao="16:9" />
          </div>
        </div>
      </Secao>

      <Secao id="contato" numero="04" rotulo="Iniciar um projeto" titulo={<Proposta>Tem uma ideia? Vamos transformar em imagem.</Proposta>}>
        <ContatoBotoes mensagem="Olá, Bernardo! Vim pelo site e quero conversar sobre um projeto." mostrarInstagram />
      </Secao>
    </>
  );
}
