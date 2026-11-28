import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjetosExplorer, ProjetosVisao } from "@/components/ProjetosExplorer";
import { getPublishedProjects } from "@/content";

export const metadata: Metadata = {
  title: "Projetos",
  description: "Trabalhos selecionados da MIKATI PROD: filmes institucionais, eventos, automotivo, imobiliário, hotelaria e mais.",
  alternates: { canonical: "/projetos" },
};

export default function ProjetosPage() {
  const projetos = getPublishedProjects();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
      <header className="mb-12">
        <p className="mb-4 text-xs font-medium tracking-[0.25em] text-ui-muted uppercase">Portfólio</p>
        <h1 className="text-5xl leading-none font-medium uppercase sm:text-7xl">Trabalhos selecionados</h1>
      </header>
      <Suspense fallback={<ProjetosVisao projetos={projetos} />}>
        <ProjetosExplorer projetos={projetos} />
      </Suspense>
    </div>
  );
}
