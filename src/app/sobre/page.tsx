import type { Metadata } from "next";
import Link from "next/link";
import { AInserir } from "@/components/AInserir";
import { Proposta } from "@/components/Proposta";
import { RetratoQuadro } from "@/components/RetratoQuadro";
import { Secao } from "@/components/Secao";
import { botaoPrimario } from "@/components/estilos";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Bernardo Micati, filmmaker e editor da MIKATI PROD: trajetória e processo de produção.",
  alternates: { canonical: "/sobre" },
};

const ETAPAS = ["Entendimento", "Direção e captação", "Edição e finalização"];

export default function SobrePage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <p className="mb-4 text-xs font-medium tracking-[0.25em] text-ui-muted uppercase">Sobre</p>
        <h1 className="max-w-5xl text-5xl leading-[0.95] font-medium uppercase sm:text-7xl">
          <Proposta>Por trás da imagem, existe intenção.</Proposta>
        </h1>
      </header>

      <Secao id="historia" numero="01" rotulo="História pessoal">
        <div className="grid gap-10 md:grid-cols-[5fr_7fr] md:items-start">
          <RetratoQuadro
            src="/bernardo/gimbal-pb.webp"
            alt="Bernardo Micati operando uma câmera num estabilizador gimbal"
            legenda="Em set · gimbal"
            className="mx-auto w-[calc(100%-1.5rem)] max-w-md md:mx-0 md:w-full"
          />
          <div className="space-y-6 text-lg leading-relaxed text-brand-cream/90">
            <blockquote className="border-l-2 border-brand-orange pl-5">
              <p>
                <Proposta>
                  Sou Bernardo Micati, filmmaker e editor. Meu trabalho começa antes do REC: entender a pessoa, a
                  marca e o que cada vídeo precisa comunicar. Da captação à edição, combino direção criativa, atenção
                  aos detalhes e tecnologia para entregar imagens com identidade. Trabalho principalmente com marcas,
                  empresários e especialistas que querem se comunicar com mais qualidade e presença.
                </Proposta>
              </p>
            </blockquote>
            <p className="text-sm text-ui-muted">
              Texto sugerido no PRD, aguardando revisão de Bernardo. Trajetória, formação e anos de experiência:{" "}
              <span className="font-mono text-brand-orange">[a inserir]</span>
            </p>
          </div>
        </div>
      </Secao>

      <Secao id="processo" numero="02" rotulo="Processo de produção" titulo={<Proposta>Da ideia ao corte final.</Proposta>}>
        <ol className="grid gap-6 md:grid-cols-3">
          {ETAPAS.map((etapa, i) => (
            <li key={etapa} className="border-t border-brand-cream/20 pt-6">
              <p className="text-xs tracking-[0.25em] text-brand-orange">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-2xl font-medium">{etapa}</h3>
              <AInserir rotulo={`Descrição da etapa "${etapa}" por Bernardo`} className="mt-4" />
            </li>
          ))}
        </ol>
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          <AInserir rotulo="Fotos de bastidor reais" proporcao="16:9" />
          <div>
            <h3 className="text-2xl font-medium">
              <Proposta>Tecnologia acelera. Criatividade direciona.</Proposta>
            </h3>
            <AInserir rotulo="Como a tecnologia e a IA entram como apoio (sem prometer edição automática)" className="mt-4" />
          </div>
        </div>
      </Secao>

      <Secao id="contato-sobre" rotulo="Próximo passo">
        <Link href="/contato" className={botaoPrimario}>
          Iniciar projeto
        </Link>
      </Secao>
    </>
  );
}
