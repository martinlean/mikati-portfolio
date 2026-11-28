import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getPublishedProjects } from "@/content";

/** Rascunhos nunca entram no sitemap (PRD 7.3). */
export default function sitemap(): MetadataRoute.Sitemap {
  const fixas = ["", "/projetos", "/sobre", "/contato", "/privacidade"].map((rota) => ({
    url: `${site.url}${rota}`,
    changeFrequency: "monthly" as const,
    priority: rota === "" ? 1 : 0.7,
  }));
  const projetos = getPublishedProjects().map((p) => ({
    url: `${site.url}/projetos/${p.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.8,
  }));
  return [...fixas, ...projetos];
}
