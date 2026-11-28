import type { Projeto } from "@/content";
import { proporcaoCss } from "./midia";

function urlDoPlayer(provedor: NonNullable<Projeto["videoProvider"]>, id: string): string {
  const v = encodeURIComponent(id);
  switch (provedor) {
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${v}?rel=0`;
    case "vimeo":
      return `https://player.vimeo.com/video/${v}?dnt=1`;
    case "mux":
      return `https://player.mux.com/${v}`;
    case "cloudflare-stream":
      return `https://iframe.videodelivery.net/${v}`;
  }
}

/** Player com controles do provedor, sem autoplay e sem áudio automático. Mantém a proporção original. */
export function VideoPlayer({ projeto }: { projeto: Projeto }) {
  if (!projeto.videoProvider || !projeto.videoId) return null;
  return (
    <div
      className="relative mx-auto w-full overflow-hidden bg-ui-surface"
      style={{
        aspectRatio: proporcaoCss(projeto.videoAspectRatio),
        maxWidth: projeto.videoAspectRatio === "9:16" ? "28rem" : undefined,
      }}
    >
      <iframe
        src={urlDoPlayer(projeto.videoProvider, projeto.videoId)}
        title={`Vídeo: ${projeto.title}`}
        loading="lazy"
        allow="fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
