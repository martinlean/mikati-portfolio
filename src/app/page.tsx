import { ExperienciaHome, type CardTrabalho } from "@/components/ExperienciaHome";
import { BOTOES_FILTRO, ROTULO_FUNCAO, ROTULO_SEGMENTO, getFeaturedProjects } from "@/content";

/**
 * Home = um plano-sequência guiado pelo scroll (roteiro em docs/storyboard.md):
 * abertura → montagem → giro → anatomia → playback → desmontagem → mergulho → trabalhos → saída → contato.
 */
export default function Home() {
  const destaques = getFeaturedProjects(6);

  // Sem projeto publicado, o túnel mostra os grupos de filtro (levam a /projetos), nunca clientes.
  const cards: CardTrabalho[] = destaques.length
    ? destaques.map((p) => ({
        titulo: p.title,
        rotulo: p.segments.map((s) => ROTULO_SEGMENTO[s]).join(" · "),
        papel: p.roles.length ? p.roles.map((r) => ROTULO_FUNCAO[r]).join(", ") : null,
        href: `/projetos/${p.slug}`,
        capa: p.coverImage?.src ?? p.posterImage?.src ?? null,
        capaAlt: p.coverAlt ?? "",
        vertical: p.coverAspectRatio === "9:16" || p.coverAspectRatio === "4:5",
      }))
    : BOTOES_FILTRO.filter((b) => b.valor).map((b) => ({
        titulo: b.rotulo,
        rotulo: "Em curadoria",
        papel: null,
        href: `/projetos?categoria=${b.valor}`,
        capa: null,
        capaAlt: "",
        vertical: false,
      }));

  return <ExperienciaHome cards={cards} emCuradoria={destaques.length === 0} />;
}
