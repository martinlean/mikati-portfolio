import type { Metadata } from "next";
import { ContatoBotoes } from "@/components/ContatoBotoes";
import { Proposta } from "@/components/Proposta";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a MIKATI PROD para iniciar um projeto audiovisual.",
  alternates: { canonical: "/contato" },
};

export default function ContatoPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
      <p className="mb-4 text-xs font-medium tracking-[0.25em] text-ui-muted uppercase">Contato</p>
      <h1 className="max-w-4xl text-5xl leading-[0.95] font-medium uppercase sm:text-7xl">
        <Proposta>Vamos criar algo?</Proposta>
      </h1>
      <p className="mt-6 max-w-xl text-lg text-brand-cream/90">
        Conte a ideia, o prazo e onde o vídeo vai circular. Eu respondo pelo canal que você preferir.
      </p>
      <ContatoBotoes
        className="mt-10"
        mensagem="Olá, Bernardo! Vim pelo site e quero iniciar um projeto."
        assunto="Novo projeto pelo site"
        mostrarInstagram
      />
      {site.contato.cidade && (
        <p className="mt-10 text-sm text-ui-muted">
          Atendimento: <span className="text-brand-cream">{site.contato.cidade}</span>
        </p>
      )}
    </div>
  );
}
