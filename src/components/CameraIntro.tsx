"use client";

/**
 * Abertura da Home: a câmera MIKATI se monta conforme a página rola e, no fim, a página "entra" pela lente.
 *
 * - A cena 3D é a mesma do vídeo renderizado no HyperFrames: motion/lib/camera-scene.js (uma fonte só).
 *   O scroll vira o tempo t (0..12 s) e render(t) desenha o quadro.
 * - three.js só é baixado no navegador, depois do pôster (LCP = pôster estático).
 * - Movimento reduzido: sem scroll longo nem scrub; câmera montada parada e textos empilhados.
 * - Sem áudio. "Pular abertura" leva direto aos trabalhos.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { botaoPrimario, botaoSecundario } from "./estilos";
import { Proposta } from "./Proposta";

const DUR = 12; // mesmo DURATION da cena
const ALTURA_VH = 620; // quanto se rola para atravessar a abertura

type Painel = { id: string; de: number; ate: number };
// janelas em segundos da cena (ver ACTS em camera-scene.js)
const JANELAS: Painel[] = [
  { id: "abertura", de: -1, ate: 1.25 },
  { id: "quem", de: 1.6, ate: 4.3 },
  { id: "ideia", de: 4.7, ate: 7.1 },
  { id: "processo", de: 7.4, ate: 8.9 },
  { id: "tecnologia", de: 9.2, ate: 10.25 },
  { id: "lente", de: 10.85, ate: 11.35 },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const janela = (de: number, ate: number, t: number, f = 0.3) =>
  de < 0 ? 1 - ss(ate - 0.35, ate + 0.15, t) : Math.min(ss(de - f, de + f, t), 1 - ss(ate - f, ate + f, t));

type Cena = { render: (t: number) => void; setSize: (w: number, h: number, pr?: number) => void };

const pixelRatio = (largura: number) => Math.min(window.devicePixelRatio || 1, largura < 768 ? 1.5 : 1.75);

export function CameraIntro() {
  const secaoRef = useRef<HTMLElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const fundoRef = useRef<HTMLDivElement>(null);
  const escuroRef = useRef<HTMLDivElement>(null);
  const irisRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const atoRef = useRef<HTMLSpanElement>(null);
  const dicaRef = useRef<HTMLParagraphElement>(null);
  const paineis = useRef<Record<string, HTMLElement | null>>({});
  const [reduzido, setReduzido] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setReduzido(mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  useEffect(() => {
    let cena: Cena | null = null;
    let vivo = true;
    let ultimoT = -1;
    let pedido = 0;

    const tamanho = () => {
      const p = palcoRef.current;
      if (!p || !cena) return;
      const r = p.getBoundingClientRect();
      cena.setSize(Math.round(r.width), Math.round(r.height), pixelRatio(r.width));
      ultimoT = -1;
    };

    const tempoDoScroll = () => {
      const s = secaoRef.current;
      if (!s) return 0;
      const r = s.getBoundingClientRect();
      const total = s.offsetHeight - (palcoRef.current?.offsetHeight ?? window.innerHeight);
      return total > 0 ? clamp(-r.top / total) * DUR : 0;
    };

    const desenhar = () => {
      pedido = 0;
      const t = reduzido ? 4.9 : tempoDoScroll();
      if (Math.abs(t - ultimoT) < 0.0005) return;
      ultimoT = t;
      cena?.render(t);

      if (reduzido) return;
      for (const j of JANELAS) {
        const el = paineis.current[j.id];
        if (!el) continue;
        const v = janela(j.de, j.ate, t);
        el.style.opacity = v.toFixed(3);
        el.style.transform = `translateY(${((1 - v) * 18).toFixed(1)}px)`;
        el.style.visibility = v < 0.01 ? "hidden" : "visible";
      }
      if (dicaRef.current) dicaRef.current.style.opacity = (1 - ss(0.1, 0.6, t)).toFixed(3);
      if (fundoRef.current) fundoRef.current.style.opacity = (1 - ss(9.2, 11.4, t)).toFixed(3);
      if (escuroRef.current) escuroRef.current.style.opacity = (ss(11.3, 11.9, t) * 0.85).toFixed(3);
      if (irisRef.current) {
        const ir = ss(11.35, 11.98, t);
        irisRef.current.style.clipPath = `circle(${(ir * 150).toFixed(2)}vmax at 50% 50%)`;
        irisRef.current.style.visibility = ir > 0 ? "visible" : "hidden";
      }
      const f = Math.round(t * 24);
      if (tcRef.current)
        tcRef.current.textContent = `00:00:${String(Math.floor(f / 24)).padStart(2, "0")}:${String(f % 24).padStart(2, "0")}`;
      if (atoRef.current) atoRef.current.textContent = `ATO ${1 + [1.4, 5, 8, 11.4].filter((x) => t >= x).length} / 5`;
    };
    const agendar = () => {
      if (!pedido) pedido = requestAnimationFrame(desenhar);
    };
    const aoRedimensionar = () => {
      tamanho();
      agendar();
    };

    (async () => {
      try {
        const [THREE, { RoomEnvironment }, { RoundedBoxGeometry }, modulo] = await Promise.all([
          import("three"),
          import("three/addons/environments/RoomEnvironment.js"),
          import("three/addons/geometries/RoundedBoxGeometry.js"),
          import("../../motion/lib/camera-scene.js"),
        ]);
        if (!vivo || !canvasRef.current || !palcoRef.current) return;
        const r = palcoRef.current.getBoundingClientRect();
        cena = (await modulo.createCameraScene({
          THREE,
          RoomEnvironment,
          RoundedBoxGeometry,
          canvas: canvasRef.current,
          width: Math.round(r.width),
          height: Math.round(r.height),
          pixelRatio: pixelRatio(r.width),
          logoUrl: "/brand/mikati-prod-negativo.png",
        })) as Cena;
        if (!vivo) return;
        tamanho();
        desenhar();
        canvasRef.current.style.opacity = "1";
        if (posterRef.current) posterRef.current.style.opacity = "0";
      } catch (erro) {
        // Sem WebGL ou falha de rede: o pôster e os textos continuam (a página não depende da animação).
        console.warn("[CameraIntro] cena 3D indisponível, mantendo o pôster", erro);
      }
    })();

    desenhar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", aoRedimensionar);
    return () => {
      vivo = false;
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", aoRedimensionar);
      if (pedido) cancelAnimationFrame(pedido);
    };
  }, [reduzido]);

  const ref = (id: string) => (el: HTMLElement | null) => {
    paineis.current[id] = el;
  };
  // Estado inicial (antes do JS): só a abertura visível.
  const ini = (id: string) =>
    reduzido || id === "abertura" ? undefined : { opacity: 0, visibility: "hidden" as const };
  const painel = reduzido
    ? "relative mx-auto mt-10 max-w-2xl px-4"
    : "absolute max-md:inset-x-4 max-md:bottom-[9vh] md:top-1/2 md:w-[min(30vw,380px)] md:-translate-y-1/2";

  return (
    <section
      id="intro"
      ref={secaoRef}
      aria-labelledby="intro-titulo"
      className="relative bg-ui-black"
      style={reduzido ? undefined : { height: `${ALTURA_VH}vh` }}
    >
      <div
        ref={palcoRef}
        className={
          reduzido
            ? "relative overflow-hidden pb-16"
            : "sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden"
        }
      >
        {/* fundo laranja da marca; escurece no mergulho */}
        <div
          ref={fundoRef}
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 55%, #e8653a 0%, var(--brand-orange) 30%, #8a2c14 64%, #2a0c05 100%)",
          }}
        />
        {/* pôster (LCP) até a cena 3D carregar */}
        <div ref={posterRef} aria-hidden="true" className="pointer-events-none absolute inset-0 transition-opacity duration-500">
          <picture>
            <source media="(max-aspect-ratio: 3/4)" srcSet="/intro/poster-9x16.webp" />
            <img src="/intro/poster-16x9.webp" alt="" className="h-full w-full object-cover" fetchPriority="high" />
          </picture>
        </div>
        <canvas
          ref={canvasRef}
          aria-label="Câmera MIKATI se montando a partir das peças"
          role="img"
          className={
            reduzido
              ? "relative block aspect-video h-auto w-full opacity-0 transition-opacity duration-500"
              : "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
          }
        />
        <div ref={escuroRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ui-black opacity-0" />
        {/* no celular o texto fica sobre a câmera: um véu escuro embaixo garante a leitura */}
        {!reduzido && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/70 via-black/35 to-transparent md:hidden"
          />
        )}

        {/* HUD de visor: cantoneiras, REC, timecode */}
        {!reduzido && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 font-mono text-[11px] tracking-[0.12em] text-brand-cream/80 md:inset-6"
          >
            <span className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-brand-cream/70" />
            <span className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-brand-cream/70" />
            <span className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-brand-cream/70" />
            <span className="absolute right-0 bottom-0 h-7 w-7 border-r-2 border-b-2 border-brand-cream/70" />
            <span className="absolute top-1.5 left-10 flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-[#ff3b2f] shadow-[0_0_8px_#ff3b2f]" />
              REC
            </span>
            <span ref={tcRef} className="absolute top-1.5 right-10 tabular-nums">
              00:00:00:00
            </span>
            <span className="absolute bottom-1.5 left-10 max-md:hidden">ƒ/1.8 · 1/50 · ISO 800 · 24p</span>
            <span ref={atoRef} className="absolute right-10 bottom-1.5 max-md:hidden">
              ATO 1 / 5
            </span>
          </div>
        )}

        {/* textos ao lado da câmera */}
        <div
          ref={ref("abertura")}
          className={reduzido ? "relative mx-auto max-w-5xl px-4 pt-10" : "absolute inset-x-4 bottom-[8vh] md:inset-x-10"}
        >
          <h1
            id="intro-titulo"
            className="font-display text-5xl leading-[0.9] font-bold tracking-[-0.03em] text-brand-white uppercase sm:text-7xl lg:text-[8.5rem]"
          >
            <Proposta>Imagens com intenção.</Proposta>
          </h1>
          <p className="mt-4 font-mono text-xs tracking-[0.22em] text-brand-cream uppercase">
            Bernardo Micati · Filmmaker &amp; Editor
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/projetos" className={botaoPrimario.replace("bg-brand-orange", "bg-brand-cream")}>
              Explorar projetos
            </Link>
            <Link href="/contato" className={`${botaoSecundario} border-brand-cream/60 bg-brand-charcoal/20 backdrop-blur-sm`}>
              Iniciar projeto
            </Link>
          </div>
          {!reduzido && (
            <p
              ref={dicaRef}
              className="mt-6 font-mono text-[11px] tracking-[0.2em] text-brand-cream/80 uppercase max-md:hidden"
            >
              Role para montar a câmera ↓
            </p>
          )}
        </div>

        <div ref={ref("quem")} className={`${painel} md:left-[5vw]`} style={ini("quem")}>
          <p className="font-mono text-xs tracking-[0.16em] text-brand-cream/80 uppercase">Quem está por trás</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-white md:text-5xl">Bernardo Micati</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-brand-white/90">
            <Proposta>
              Filmmaker, editor e diretor criativo da MIKATI PROD. O trabalho começa antes do REC: entender a pessoa, a
              marca e o que cada vídeo precisa comunicar.
            </Proposta>
          </p>
        </div>

        <div ref={ref("ideia")} className={`${painel} md:right-[5vw] md:text-right`} style={ini("ideia")}>
          <p className="font-mono text-xs tracking-[0.16em] text-brand-cream/80 uppercase">Ideia central</p>
          <h2 className="mt-2 font-display text-3xl leading-[1.02] font-bold tracking-tight text-brand-white md:text-5xl">
            <Proposta>A câmera registra. A direção dá sentido.</Proposta>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-brand-white/90">
            Marcas, instituições, eventos, automotivo, imobiliário e hotelaria, cada um com a linguagem que pede.
          </p>
        </div>

        <div ref={ref("processo")} className={`${painel} md:left-[5vw]`} style={ini("processo")}>
          <p className="font-mono text-xs tracking-[0.16em] text-brand-cream/80 uppercase">Da ideia ao corte final</p>
          <ol className="mt-4 grid gap-3 font-display text-xl text-brand-white md:text-2xl">
            <li>
              <span className="mr-3 font-mono text-xs text-brand-cream/70">01</span>Direção e roteiro
            </li>
            <li>
              <span className="mr-3 font-mono text-xs text-brand-cream/70">02</span>Captação e fotografia
            </li>
            <li>
              <span className="mr-3 font-mono text-xs text-brand-cream/70">03</span>Edição e pós-produção
            </li>
          </ol>
        </div>

        <div ref={ref("tecnologia")} className={`${painel} md:right-[5vw] md:text-right`} style={ini("tecnologia")}>
          <p className="font-mono text-xs tracking-[0.16em] text-brand-cream/80 uppercase">Processo</p>
          <h2 className="mt-2 font-display text-3xl leading-[1.02] font-bold tracking-tight text-brand-white md:text-5xl">
            <Proposta>Tecnologia acelera. Criatividade direciona.</Proposta>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-brand-white/90">
            Ferramentas de IA nas etapas técnicas; seleção, ritmo e estética continuam humanos.
          </p>
        </div>

        {!reduzido && (
          <div
            ref={ref("lente")}
            aria-hidden="true"
            className="absolute inset-x-4 bottom-[10vh] text-center"
            style={ini("lente")}
          >
            <p className="font-display text-3xl font-medium tracking-tight text-brand-white md:text-6xl">
              Agora, olhe pela lente.
            </p>
          </div>
        )}

        {/* íris: abre a partir do centro da lente e entrega a seção de trabalhos */}
        {!reduzido && (
          <div
            ref={irisRef}
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center bg-brand-charcoal px-4 text-center"
            style={{ clipPath: "circle(0 at 50% 50%)", visibility: "hidden" }}
          >
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-brand-orange">01 / TRABALHOS SELECIONADOS</p>
              <p className="mt-3 font-display text-5xl leading-[0.9] font-bold tracking-[-0.035em] text-brand-cream md:text-8xl">
                O que já passou por esta lente.
              </p>
            </div>
          </div>
        )}

        {!reduzido && (
          <a
            href="#trabalhos"
            className="absolute bottom-4 z-10 rounded-sm border border-brand-cream/50 bg-brand-charcoal/40 px-3 py-2 font-mono text-[11px] tracking-[0.14em] text-brand-cream uppercase backdrop-blur-sm hover:bg-brand-charcoal/70 max-md:right-1/2 max-md:translate-x-1/2 md:right-8 md:bottom-12"
          >
            Pular abertura ↓
          </a>
        )}
      </div>
    </section>
  );
}
