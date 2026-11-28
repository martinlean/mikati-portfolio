import type { Metadata } from "next";
import { linkEmail, site } from "@/config/site";
import { linkSublinhado } from "@/components/estilos";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Como o site da MIKATI PROD trata dados de visitantes.",
  alternates: { canonical: "/privacidade" },
};

/** Reflete o que o site coleta HOJE: nada (sem formulário, sem analytics, sem cookies próprios). */
export default function PrivacidadePage() {
  const email = linkEmail("Privacidade");
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <h1 className="text-5xl leading-none font-medium uppercase sm:text-6xl">Privacidade</h1>
      <div className="mt-10 space-y-6 leading-relaxed text-brand-cream/90">
        <p>
          Este site é o portfólio da {site.nome}. Ele não tem formulário, não usa ferramentas de analytics e não grava
          cookies próprios de rastreamento.
        </p>
        <p>
          Ao clicar em WhatsApp, e-mail ou Instagram, você sai do site e passa a usar o serviço escolhido, com as regras
          de privacidade dele. Vídeos dos projetos podem ser exibidos por players de terceiros (YouTube, Vimeo, Mux ou
          Cloudflare Stream), carregados só nas páginas de projeto.
        </p>
        <p>
          Se o site passar a coletar dados (formulário de contato ou medição de audiência), esta página será atualizada
          antes, descrevendo o que é coletado, para quê e como pedir a exclusão.
        </p>
        <p>
          Dúvidas:{" "}
          {email ? (
            <a href={email} className={linkSublinhado}>
              {site.contato.email}
            </a>
          ) : (
            <span>
              <span className="font-mono text-brand-orange">[a inserir]</span> e-mail de contato
            </span>
          )}
          .
        </p>
        <p className="text-sm text-ui-muted">
          Responsável e data de atualização: <span className="font-mono text-brand-orange">[a inserir]</span>
        </p>
      </div>
    </div>
  );
}
