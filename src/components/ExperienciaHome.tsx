"use client";

/**
 * Home imersiva: um plano-sequência guiado pelo scroll (roteiro em docs/storyboard.md).
 *
 * - A cena 3D é a mesma do HyperFrames (motion/lib/camera-scene.js): o scroll vira o tempo t e render(t)
 *   desenha o quadro. Capítulos, paradas e fundo (overlays) vêm de lá: uma fonte só.
 * - Textos, etiquetas, cards de trabalho e botões são HTML (acessíveis, links reais) por cima da cena.
 * - three.js só é baixado no navegador, depois do pôster. Sem WebGL, fica o pôster e o conteúdo.
 * - Movimento reduzido: página comum, sem scrub, com o mesmo conteúdo.
 * - Sem áudio.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, DURATION, STOPS, overlays } from "../../motion/lib/camera-scene.js";
import { ContatoBotoes } from "./ContatoBotoes";
import { botaoPrimario, botaoSecundarioClaro, linkSublinhado } from "./estilos";
import { Proposta } from "./Proposta";

export type CardTrabalho = {
  titulo: string;
  rotulo: string;
  papel: string | null;
  href: string;
  capa: string | null;
  capaAlt: string;
  vertical: boolean;
};

type Cena = {
  render: (t: number) => void;
  setSize: (w: number, h: number, pr?: number) => void;
  project: (nome: string) => { x: number; y: number; visible: boolean } | null;
};

// Quanto se rola (em % da altura da tela) em cada capítulo. O túnel cresce com o número de trabalhos.
const PESO: Record<string, number> = {
  abertura: 100,
  montagem: 130,
  giro: 60,
  anatomia: 520,
  playback: 200,
  desmonte: 110,
  mergulho: 110,
  trabalhos: 0,
  saida: 140,
  cta: 120,
};
const VH_POR_TRABALHO = 130;
const VH_RETRATO = 170;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0→1→0 em volta da janela [de, ate] com rampa f. */
const janela = (de: number, ate: number, t: number, f = 0.3) => Math.min(ss(de - f, de + f, t), 1 - ss(ate - f, ate + f, t));
const pixelRatio = (largura: number) => Math.min(window.devicePixelRatio || 1, largura < 768 ? 1.5 : 1.75);

// Textos das paradas da anatomia (PRD 6.4–6.6, 5.2, 9). Os marcados com <Proposta> aguardam o Bernardo.
const PARADAS: Record<string, { peca: string; titulo: React.ReactNode; corpo: React.ReactNode }> = {
  lente: {
    peca: "01 · Lente → Direção",
    titulo: <Proposta>A direção começa antes do REC.</Proposta>,
    corpo: "Entender a pessoa, a marca e o que cada vídeo precisa comunicar.",
  },
  servicos: {
    peca: "02 · Dial de comando → Serviços",
    titulo: "O que eu faço",
    corpo: (
      <ul className="mt-1 grid gap-1">
        <li>Captação e direção</li>
        <li>Edição e pós-produção</li>
        <li>Produção de conteúdo audiovisual</li>
        <li>Fotografia</li>
      </ul>
    ),
  },
  segmentos: {
    peca: "03 · Dial de modos → Segmentos",
    titulo: "Para quem",
    corpo: (
      <ul className="mt-1 grid gap-1">
        <li>Corporativo &amp; Educação</li>
        <li>Eventos</li>
        <li>Automotivo</li>
        <li>Imobiliário &amp; Hotelaria</li>
        <li>Pessoas &amp; Lifestyle</li>
      </ul>
    ),
  },
  cartao: {
    peca: "04 · Cartão → Edição com IA",
    titulo: <Proposta>Tecnologia acelera. Criatividade direciona.</Proposta>,
    corpo: "Automações e IA nas etapas técnicas; seleção, ritmo, narrativa e revisão continuam humanas.",
  },
  tela: {
    peca: "05 · Tela → Processo",
    titulo: <Proposta>Da ideia ao corte final.</Proposta>,
    corpo: "Entendimento, direção e captação, edição e finalização.",
  },
};

export function ExperienciaHome({ cards, emCuradoria }: { cards: CardTrabalho[]; emCuradoria: boolean }) {
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setReduzido(mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);
  return reduzido ? <HomeEstatica cards={cards} emCuradoria={emCuradoria} /> : <HomeImersiva cards={cards} emCuradoria={emCuradoria} />;
}

/* ------------------------------------------------------------------------------------------------ */

function HomeImersiva({ cards, emCuradoria }: { cards: CardTrabalho[]; emCuradoria: boolean }) {
  // mapa scroll (vh) ↔ tempo da cena (s)
  const mapa = useMemo(() => {
    let acc = 0;
    // "retrato" é um trecho só do site: a cena fica parada em 4,5 s (câmera montada, de frente)
    // enquanto a foto real do Bernardo assume o lugar da câmera 3D.
    const base = CHAPTERS.flatMap((c) =>
      c.id === "montagem" ? [c, { id: "retrato", start: c.end, end: c.end }] : [c]
    );
    const caps = base.map((c) => {
      const vh =
        c.id === "trabalhos" ? Math.max(cards.length, 3) * VH_POR_TRABALHO : c.id === "retrato" ? VH_RETRATO : PESO[c.id];
      const item = { ...c, vh, de: acc };
      acc += vh;
      return item;
    });
    return { caps, total: acc };
  }, [cards.length]);

  const secaoRef = useRef<HTMLElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const fundoRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const veuClaroRef = useRef<HTMLDivElement>(null);
  const veuEscuroRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const linhaRef = useRef<SVGLineElement>(null);
  const pontoRef = useRef<SVGCircleElement>(null);
  const els = useRef<Record<string, HTMLElement | null>>({});
  const cardEls = useRef<(HTMLElement | null)[]>([]);
  const [capAtual, setCapAtual] = useState("abertura");

  const scrollParaTempo = useCallback(
    (t: number) => {
      const s = secaoRef.current;
      const p = palcoRef.current;
      if (!s || !p) return;
      const c = mapa.caps.find((x) => t < x.end) ?? mapa.caps[mapa.caps.length - 1];
      const vh = c.de + (c.end > c.start ? clamp((t - c.start) / (c.end - c.start)) : 0) * c.vh;
      const total = s.offsetHeight - p.offsetHeight;
      const topo = s.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: topo + (vh / mapa.total) * total + 2, behavior: "smooth" });
    },
    [mapa]
  );

  useEffect(() => {
    let cena: Cena | null = null;
    let vivo = true;
    let ultimoT = -1;
    let pedido = 0;
    let capVisto = "";
    let retratoP = 0; // 0..1 dentro do trecho do retrato
    let ultimoR = -1;
    let cenaPronta = false;

    const tempoDoScroll = () => {
      const s = secaoRef.current;
      const p = palcoRef.current;
      if (!s || !p) return 0;
      const total = s.offsetHeight - p.offsetHeight;
      const x = total > 0 ? clamp(-s.getBoundingClientRect().top / total) * mapa.total : 0;
      const c = mapa.caps.find((k) => x < k.de + k.vh) ?? mapa.caps[mapa.caps.length - 1];
      const r = mapa.caps.find((k) => k.id === "retrato")!;
      retratoP = clamp((x - r.de) / r.vh);
      return c.start + clamp((x - c.de) / c.vh) * (c.end - c.start);
    };

    const mostra = (id: string, v: number, desloca = 18) => {
      const el = els.current[id];
      if (!el) return;
      el.style.opacity = v.toFixed(3);
      el.style.transform = `translateY(${((1 - v) * desloca).toFixed(1)}px)`;
      el.style.visibility = v < 0.01 ? "hidden" : "visible";
      el.style.pointerEvents = v > 0.5 ? "auto" : "none";
    };

    const desenhar = () => {
      pedido = 0;
      const t = tempoDoScroll();
      if (Math.abs(t - ultimoT) < 0.0004 && Math.abs(retratoP - ultimoR) < 0.0005) return;
      ultimoT = t;
      ultimoR = retratoP;
      cena?.render(t);

      const o = overlays(t);
      if (fundoRef.current) fundoRef.current.style.opacity = o.ground.toFixed(3);
      if (flashRef.current) flashRef.current.style.opacity = o.flash.toFixed(3);
      if (veuEscuroRef.current) veuEscuroRef.current.style.opacity = (1 - o.ground).toFixed(3);

      // painéis por capítulo
      mostra("abertura", 1 - ss(1.0, 1.6, t));
      mostra("abertura-fundo", 1 - ss(1.0, 1.6, t), -18);
      mostra("abertura-frente", 1 - ss(1.0, 1.6, t), 26);
      mostra("abertura-marca", 1 - ss(1.0, 1.6, t), 26);
      // retrato: a câmera 3D dá lugar ao Bernardo com a câmera no olho (a lente dele no lugar da lente 3D)
      const rp = retratoP;
      const vr = ss(0.0, 0.2, rp) * (1 - ss(0.82, 1.0, rp));
      mostra("retrato-foto", vr, 28);
      mostra("retrato-texto", ss(0.12, 0.28, rp) * (1 - ss(0.8, 0.95, rp)));
      const foto = els.current["retrato-img"];
      if (foto) foto.style.scale = (1.06 - 0.06 * rp).toFixed(4); // aproximação lenta, quase imperceptível
      if (cenaPronta && canvasRef.current) canvasRef.current.style.opacity = (1 - vr).toFixed(3);
      mostra("playback", janela(16.0, 19.3, t));
      mostra("lente-aviso", janela(20.7, 21.9, t));
      mostra("trabalhos-topo", janela(24.4, 29.9, t, 0.25), 0);
      mostra("cta", ss(33.3, 34.3, t));
      // véu claro do celular: só sob os textos grafite soltos no cinza (os painéis da anatomia têm caixa própria)
      const soltos = Math.max(1 - ss(1.0, 1.6, t), vr, janela(20.7, 21.9, t), ss(33.3, 34.3, t));
      if (veuClaroRef.current) veuClaroRef.current.style.opacity = (soltos * o.ground).toFixed(3);
      const dica = els.current["dica"];
      if (dica) dica.style.opacity = (1 - ss(0.1, 0.6, t)).toFixed(3);

      // anatomia: etiqueta ligada à peça por uma linha
      let ativa: string | null = null;
      let forca = 0;
      for (const s of STOPS) {
        const v = janela(s.at - 0.7, s.at + 0.7, t, 0.25);
        mostra(`parada-${s.id}`, v);
        if (v > forca) {
          forca = v;
          ativa = s.id;
        }
      }
      const linha = linhaRef.current;
      const ponto = pontoRef.current;
      if (linha && ponto) {
        const a = ativa && cena ? cena.project(ativa) : null;
        const caixa = ativa ? els.current[`parada-${ativa}`] : null;
        const palco = palcoRef.current?.getBoundingClientRect();
        if (a && a.visible && caixa && palco && forca > 0.02) {
          const r = caixa.getBoundingClientRect();
          const celular = palco.width < 768;
          const bx = celular ? r.left + 24 - palco.left : a.x < r.left - palco.left ? r.left - palco.left - 8 : r.right - palco.left + 8;
          const by = celular ? r.top - palco.top - 8 : r.top - palco.top + 20;
          linha.setAttribute("x1", a.x.toFixed(1));
          linha.setAttribute("y1", a.y.toFixed(1));
          linha.setAttribute("x2", bx.toFixed(1));
          linha.setAttribute("y2", by.toFixed(1));
          ponto.setAttribute("cx", a.x.toFixed(1));
          ponto.setAttribute("cy", a.y.toFixed(1));
          linha.style.opacity = ponto.style.opacity = forca.toFixed(3);
        } else {
          linha.style.opacity = ponto.style.opacity = "0";
        }
      }

      // túnel: cada trabalho vem do fundo, para no centro e passa por nós
      const tc = CHAPTERS.find((c) => c.id === "trabalhos")!;
      const q = (t - tc.start) / (tc.end - tc.start); // sem clamp: antes do túnel fica negativo
      const n = cardEls.current.length;
      cardEls.current.forEach((el, k) => {
        if (!el) return;
        const u = q * (n + 0.4) - k - 0.4; // <0: ainda longe; 0..1: na vez dele
        const chega = ss(-0.55, 0.12, u);
        const sai = ss(0.55, 0.85, u);
        const escala = 0.3 + 0.7 * chega + 0.8 * sai;
        const op = chega * (1 - sai);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate(-50%, -50%) scale(${escala.toFixed(3)})`;
        el.style.visibility = op < 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = op > 0.6 ? "auto" : "none";
        el.style.zIndex = String(10 + Math.round(op * 10));
      });

      const f = Math.round(t * 24);
      if (tcRef.current)
        tcRef.current.textContent = `00:00:${String(Math.floor(f / 24)).padStart(2, "0")}:${String(f % 24).padStart(2, "0")}`;

      const cap = CHAPTERS.find((c) => t < c.end)?.id ?? "cta";
      if (cap !== capVisto) {
        capVisto = cap;
        setCapAtual(cap);
      }
    };
    const agendar = () => {
      if (!pedido) pedido = requestAnimationFrame(desenhar);
    };
    const tamanho = () => {
      const p = palcoRef.current;
      if (!p || !cena) return;
      const r = p.getBoundingClientRect();
      cena.setSize(Math.round(r.width), Math.round(r.height), pixelRatio(r.width));
      ultimoT = -1;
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
          slides: cards.map((c) => ({ title: c.titulo, label: c.rotulo, image: c.capa })),
        })) as Cena;
        if (!vivo) return;
        tamanho();
        ultimoT = -1;
        desenhar();
        canvasRef.current.style.opacity = "1";
        canvasRef.current.style.transition = "none";
        cenaPronta = true;
        if (posterRef.current) posterRef.current.style.opacity = "0";
      } catch (erro) {
        console.warn("[ExperienciaHome] cena 3D indisponível, mantendo o pôster", erro);
      }
    })();

    desenhar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", tamanho);
    return () => {
      vivo = false;
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", tamanho);
      if (pedido) cancelAnimationFrame(pedido);
    };
  }, [mapa, cards]);

  const reg = (id: string) => (el: HTMLElement | null) => {
    els.current[id] = el;
  };
  const oculto = { opacity: 0, visibility: "hidden" as const };
  const painel =
    "absolute max-md:inset-x-4 max-md:bottom-[9vh] md:top-1/2 md:w-[min(30vw,380px)] md:-translate-y-1/2";
  const capDe = (id: string) => mapa.caps.find((c) => c.id === id)!;
  const antesDosTrabalhos = CHAPTERS.findIndex((c) => c.id === capAtual) < CHAPTERS.findIndex((c) => c.id === "trabalhos");

  const indice: { id: string; rotulo: string; t: number }[] = [
    { id: "abertura", rotulo: "Abertura", t: 0 },
    { id: "anatomia", rotulo: "Anatomia", t: capDe("anatomia").start + 0.4 },
    { id: "trabalhos", rotulo: "Trabalhos", t: capDe("trabalhos").start + 0.15 },
    { id: "cta", rotulo: "Contato", t: DURATION },
  ];
  const ordem = CHAPTERS.map((c) => c.id);
  const indiceAtivo = [...indice].reverse().find((i) => ordem.indexOf(capAtual) >= ordem.indexOf(i.id))?.id;

  return (
    <section
      id="intro"
      ref={secaoRef}
      aria-labelledby="intro-titulo"
      className="relative bg-ui-black"
      style={{ height: `calc(${mapa.total}vh + 100svh - var(--header-h))` }}
    >
      {/* âncoras reais para "Pular" e para links externos (#trabalhos, #contato) */}
      <div id="trabalhos" aria-hidden="true" className="pointer-events-none absolute left-0 h-px w-px" style={{ top: `${capDe("trabalhos").de + 4}vh` }} />
      <div id="contato" aria-hidden="true" className="pointer-events-none absolute left-0 h-px w-px" style={{ top: `${mapa.total}vh` }} />

      <div ref={palcoRef} className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden">
        <div
          ref={fundoRef}
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 95% at 50% 46%, var(--studio-light) 0%, var(--studio) 58%, var(--studio-shadow) 100%)",
          }}
        />
        {/* 00 abertura, camada de trás: palavra cheia ATRÁS da câmera (o canvas é transparente) */}
        <div
          ref={reg("abertura-fundo")}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[25%] text-center select-none md:top-[7%]"
        >
          <span className="block font-display text-[21vw] leading-[0.8] font-bold tracking-[-0.05em] text-brand-cream uppercase md:text-[19vw]">
            Imagens
          </span>
        </div>
        <div ref={posterRef} aria-hidden="true" className="pointer-events-none absolute inset-0 transition-opacity duration-500">
          <picture>
            <source media="(max-aspect-ratio: 3/4)" srcSet="/intro/poster-9x16.webp" />
            <img src="/intro/poster-16x9.webp" alt="" className="h-full w-full object-cover" fetchPriority="high" />
          </picture>
        </div>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Câmera MIKATI: monta, mostra os detalhes, desmonta e a página entra pela lente"
          className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
        />
        <div
          ref={flashRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ background: "radial-gradient(circle at 50% 50%, #fff 0%, #cdb8ff 30%, #6b4ea8 60%, #0b0b0b 100%)" }}
        />
        {/* véus do celular: claro no estúdio (texto grafite), escuro dentro da lente (texto creme) */}
        <div ref={veuClaroRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-studio-light/85 via-studio-light/50 to-transparent md:hidden" />
        <div ref={veuEscuroRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/70 via-black/35 to-transparent opacity-0 md:hidden" />

        {/* 00 abertura, camada da frente: palavra vazada NA FRENTE da câmera. O contorno creme em "difference"
            fica grafite sobre o cinza e creme sobre o corpo preto: legível nos dois. A marca "proposta" vai numa
            cópia sem mistura, com o mesmo desenho, para manter a cor laranja. */}
        <div
          ref={reg("abertura-frente")}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[50%] text-center mix-blend-difference select-none md:top-[47%] [&_[title]]:invisible"
        >
          <Proposta>
            <span className="font-display text-[10.4vw] leading-[0.9] font-bold tracking-[-0.035em] uppercase md:text-[9vw] text-transparent [-webkit-text-stroke:1.5px_#ECE9E2] md:[-webkit-text-stroke:2px_#ECE9E2]">
              Com intenção.
            </span>
          </Proposta>
        </div>
        <div
          ref={reg("abertura-marca")}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[50%] text-center select-none md:top-[47%]"
        >
          <Proposta>
            <span className="invisible font-display text-[10.4vw] leading-[0.9] font-bold tracking-[-0.035em] uppercase md:text-[9vw]">Com intenção.</span>
          </Proposta>
        </div>

        {/* HUD de visor */}
        {/* Creme em "difference": grafite sobre o cinza de estúdio, creme sobre o corpo preto e dentro da lente. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 font-mono text-[11px] tracking-[0.12em] text-brand-cream md:inset-6">
          <span className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-current mix-blend-difference" />
          <span className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-current mix-blend-difference" />
          <span className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-current mix-blend-difference" />
          <span className="absolute right-0 bottom-0 h-7 w-7 border-r-2 border-b-2 border-current mix-blend-difference" />
          <i className="absolute top-[9px] left-10 h-2 w-2 rounded-full bg-brand-orange shadow-[0_0_8px_#D9532F]" />
          <span className="absolute top-1.5 left-14 mix-blend-difference">REC</span>
          <span ref={tcRef} className="absolute top-1.5 right-10 tabular-nums mix-blend-difference">
            00:00:00:00
          </span>
          <span className="absolute bottom-1.5 left-10 mix-blend-difference max-md:hidden">ƒ/1.8 · 1/50 · ISO 800 · 24p</span>
        </div>

        {/* linha da etiqueta (anatomia) */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <line ref={linhaRef} stroke="#D9532F" strokeWidth="1.5" style={{ opacity: 0 }} />
          <circle ref={pontoRef} r="5" fill="#ECE9E2" stroke="#D9532F" strokeWidth="2.5" style={{ opacity: 0 }} />
        </svg>

        {/* 00 abertura: o h1 é o texto inteiro; as palavras gigantes acima são a versão visual (aria-hidden) */}
        <div
          ref={reg("abertura")}
          className="absolute inset-x-4 bottom-[10vh] flex flex-col gap-5 md:inset-x-10 md:bottom-[14vh] md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h1 id="intro-titulo" className="sr-only">
              <Proposta>Imagens com intenção.</Proposta>
            </h1>
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-brand-charcoal uppercase">
              <i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
              Filmmaker &amp; Editor
            </p>
            <p className="mt-1 font-serif text-4xl leading-none text-brand-charcoal md:text-5xl">Bernardo Micati</p>
          </div>
          <div className="md:text-right">
            <p ref={reg("dica")} className="mb-4 font-mono text-[11px] tracking-[0.2em] text-brand-charcoal uppercase max-md:hidden">
              Role para montar a câmera ↓
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/projetos" className={botaoPrimario}>
                Explorar projetos
              </Link>
              <Link href="/contato" className={botaoSecundarioClaro}>
                Iniciar projeto
              </Link>
            </div>
          </div>
        </div>

        {/* 01 montagem */}
        {/* 01b retrato de revista: a câmera 3D sai de cena, entra a foto do Bernardo num quadro com cantoneiras */}
        <div
          ref={reg("retrato-foto")}
          className="absolute max-md:top-[7%] max-md:left-1/2 max-md:w-[min(56vw,260px)] max-md:-translate-x-1/2 md:top-1/2 md:left-[12vw] md:w-[min(27vw,400px)] md:-translate-y-1/2"
          style={oculto}
        >
          <figure className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-ui-surface shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]">
              <img
                ref={(el) => {
                  els.current["retrato-img"] = el;
                }}
                src="/bernardo/retrato-pb.webp"
                alt="Bernardo Micati fotografando, com a câmera no olho"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            {/* cantoneiras do visor, em laranja (detalhe pontual da marca) */}
            <span aria-hidden="true" className="absolute -top-3 -left-3 h-8 w-8 border-t-2 border-l-2 border-brand-orange" />
            <span aria-hidden="true" className="absolute -top-3 -right-3 h-8 w-8 border-t-2 border-r-2 border-brand-orange" />
            <span aria-hidden="true" className="absolute -bottom-3 -left-3 h-8 w-8 border-b-2 border-l-2 border-brand-orange" />
            <span aria-hidden="true" className="absolute -right-3 -bottom-3 h-8 w-8 border-r-2 border-b-2 border-brand-orange" />
            <figcaption className="mt-5 flex max-md:hidden justify-between font-mono text-[10px] tracking-[0.14em] text-brand-charcoal/70 uppercase">
              <span>Retrato · P&amp;B</span>
              <span>MIKATI PROD</span>
            </figcaption>
          </figure>
        </div>
        <div
          ref={reg("retrato-texto")}
          className="absolute max-md:inset-x-6 max-md:bottom-[9vh] md:top-1/2 md:right-[10vw] md:w-[min(38vw,520px)] md:-translate-y-1/2"
          style={oculto}
        >
          <p className="flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-brand-charcoal uppercase">
            <i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
            Quem está por trás
          </p>
          {/* font-family inline: a regra global de h1–h4 (display) vence a classe utilitária */}
          <h2 className="mt-3 text-[2.6rem] leading-[0.92] font-normal text-brand-charcoal md:text-[5.5rem]" style={{ fontFamily: "var(--font-serif)" }}>
            Bernardo Micati
          </h2>
          <p className="mt-3 font-mono text-[11px] tracking-[0.16em] text-brand-charcoal/80 uppercase">Filmmaker · Editor · Diretor criativo</p>
          <div aria-hidden="true" className="my-5 h-px w-16 bg-brand-charcoal/40" />
          <p className="max-w-[46ch] text-[15px] leading-relaxed text-brand-charcoal md:text-base">
            <Proposta>
              O trabalho começa antes do REC: entender a pessoa, a marca e o que cada vídeo precisa comunicar. Da captação à
              edição, imagens com identidade para marcas, empresas e especialistas.
            </Proposta>
          </p>
          <p className="mt-5">
            <Link href="/sobre" className={`${linkSublinhado} text-sm text-brand-charcoal`}>
              Sobre mim e meu processo
            </Link>
          </p>
        </div>

        {/* 03 anatomia: uma etiqueta por parada */}
        {STOPS.map((s, i) => {
          const d = PARADAS[s.id];
          const direita = i % 2 === 0;
          return (
            <div
              key={s.id}
              ref={reg(`parada-${s.id}`)}
              className={`${painel} rounded-sm border border-brand-cream/15 bg-brand-charcoal/70 p-5 backdrop-blur-md ${direita ? "md:right-[5vw]" : "md:left-[5vw]"}`}
              style={oculto}
            >
              <p className="font-mono text-[11px] tracking-[0.14em] text-brand-orange uppercase">{d.peca}</p>
              <h2 className="mt-2 font-display text-2xl leading-[1.05] font-bold tracking-tight text-brand-white md:text-3xl">{d.titulo}</h2>
              <div className="mt-2 text-[15px] leading-relaxed text-brand-cream/90">{d.corpo}</div>
            </div>
          );
        })}

        {/* 04 playback */}
        <div
          ref={reg("playback")}
          className={`${painel} rounded-sm border border-brand-cream/15 bg-brand-charcoal/75 p-5 backdrop-blur-md md:right-[5vw]`}
          style={oculto}
        >
          <p className="font-mono text-[11px] tracking-[0.14em] text-brand-orange uppercase">Na tela da câmera</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-brand-white md:text-4xl">Trabalhos selecionados</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-brand-cream/90">
            {emCuradoria
              ? "Em curadoria: os primeiros cases entram aqui assim que forem aprovados."
              : `${cards.length} trabalhos, de segmentos diferentes, com a mesma assinatura.`}
          </p>
        </div>

        {/* 05 desmontagem */}
        <div ref={reg("lente-aviso")} aria-hidden="true" className="absolute inset-x-4 bottom-[10vh] text-center" style={oculto}>
          <p className="font-display text-3xl font-medium tracking-tight text-brand-charcoal md:text-6xl">Agora, olhe pela lente.</p>
        </div>

        {/* 07 trabalhos dentro da óptica */}
        <div ref={reg("trabalhos-topo")} className="absolute inset-x-4 top-10 flex items-baseline justify-between gap-4 md:inset-x-12" style={oculto}>
          <p className="font-mono text-xs tracking-[0.2em] text-brand-orange uppercase">01 / Trabalhos selecionados</p>
          <Link href="/projetos" className={`${linkSublinhado} text-sm text-brand-cream`}>
            Ver todos os projetos
          </Link>
        </div>
        <ol aria-label="Trabalhos selecionados" className="absolute inset-0">
          {cards.map((c, k) => (
            <li
              key={c.href}
              ref={(el) => {
                cardEls.current[k] = el;
              }}
              className="absolute top-1/2 left-1/2 origin-center"
              style={{ ...oculto, transform: "translate(-50%, -50%) scale(0.3)" }}
            >
              <Link href={c.href} className="group block focus-visible:outline-offset-8">
                <div
                  className={`relative overflow-hidden border border-brand-cream/20 bg-ui-surface ${c.vertical ? "aspect-[9/16] h-[58vh] max-w-[80vw]" : "aspect-video w-[min(640px,84vw)]"}`}
                >
                  {c.capa ? (
                    <img src={c.capa} alt={c.capaAlt} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-end bg-[radial-gradient(120%_120%_at_20%_0%,#2a1d18,#0b0b0b)] p-6">
                      <span className="font-mono text-[11px] tracking-[0.16em] text-brand-orange uppercase">{c.rotulo}</span>
                      <span className="mt-2 font-display text-3xl font-bold text-brand-cream md:text-5xl">{c.titulo}</span>
                    </div>
                  )}
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-6 text-sm">
                  <span>
                    <span className="block font-display text-lg text-brand-white">{c.titulo}</span>
                    <span className="font-mono text-[11px] tracking-[0.12em] text-ui-muted uppercase">
                      {c.rotulo}
                      {c.papel ? ` · ${c.papel}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tracking-[0.14em] text-brand-orange uppercase group-hover:underline">
                    {emCuradoria ? "Ver categoria →" : "Ver projeto →"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        {/* 09 contato: a câmera de costas à esquerda, a chamada à direita */}
        <div
          ref={reg("cta")}
          className="absolute max-md:inset-x-4 max-md:bottom-[7vh] md:top-1/2 md:right-[6vw] md:w-[min(40vw,520px)] md:-translate-y-1/2"
          style={oculto}
        >
          <p className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-brand-charcoal uppercase">
            <i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
            Iniciar um projeto
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[0.95] font-bold tracking-tight text-brand-charcoal md:text-6xl">
            <Proposta>Tem uma ideia? Vamos transformar em imagem.</Proposta>
          </h2>
          <ContatoBotoes className="mt-6" claro mostrarInstagram mensagem="Olá, Bernardo! Vi o portfólio da MIKATI e quero conversar sobre um projeto." />
          <p className="mt-5 text-sm text-brand-charcoal">
            <Link href="/sobre" className={`${linkSublinhado} hover:text-black`}>
              Sobre mim e meu processo
            </Link>
          </p>
        </div>

        {/* índice dos capítulos */}
        <nav
          aria-label="Capítulos da página"
          className="absolute top-1/2 right-3 z-20 -translate-y-1/2 rounded-full bg-brand-charcoal/70 px-2 py-3 backdrop-blur-sm max-md:hidden"
        >
          {/* pílula só com os pontos (não cobre os painéis); o nome aparece ao passar o mouse ou no foco */}
          <ol className="grid gap-3">
            {indice.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => scrollParaTempo(i.t)}
                  aria-current={indiceAtivo === i.id ? "step" : undefined}
                  className="group relative flex items-center p-0.5 font-mono text-[10px] tracking-[0.14em] text-brand-cream/60 uppercase hover:text-brand-white aria-[current=step]:text-brand-white"
                >
                  <span className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded-sm bg-brand-charcoal/85 px-2 py-1 whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {i.rotulo}
                  </span>
                  <i className="h-2 w-2 rounded-full border border-current group-aria-[current=step]:bg-brand-orange group-aria-[current=step]:border-brand-orange" />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <button
          type="button"
          onClick={() => scrollParaTempo(antesDosTrabalhos ? capDe("trabalhos").start + 0.15 : DURATION)}
          className="absolute bottom-4 z-20 rounded-sm border border-brand-cream/30 bg-brand-charcoal/85 px-3 py-2 font-mono text-[11px] tracking-[0.14em] whitespace-nowrap text-brand-cream uppercase backdrop-blur-sm hover:bg-brand-charcoal max-md:right-1/2 max-md:translate-x-1/2 md:right-8 md:bottom-12"
          style={capAtual === "cta" ? { visibility: "hidden" } : undefined}
        >
          {antesDosTrabalhos ? "Pular para os trabalhos ↓" : "Ir para o contato ↓"}
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------ */

/** Movimento reduzido: o mesmo conteúdo, como página comum, sem animação. */
function HomeEstatica({ cards, emCuradoria }: { cards: CardTrabalho[]; emCuradoria: boolean }) {
  return (
    <div className="bg-ui-black">
      <section aria-labelledby="intro-titulo" className="relative overflow-hidden">
        <picture>
          <source media="(max-aspect-ratio: 3/4)" srcSet="/intro/poster-9x16.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element -- pôster com crop próprio via <picture> */}
          <img
            src="/intro/poster-16x9.webp"
            alt=""
            className="h-[60svh] w-full object-cover"
            style={{ background: "radial-gradient(120% 95% at 50% 46%, var(--studio-light) 0%, var(--studio) 58%, var(--studio-shadow) 100%)" }}
          />
        </picture>
        <div className="mx-auto max-w-5xl px-4 py-12">
          <h1 id="intro-titulo" className="font-display text-5xl leading-[0.9] font-bold text-brand-white uppercase sm:text-7xl">
            <Proposta>Imagens com intenção.</Proposta>
          </h1>
          <p className="mt-4 font-mono text-xs tracking-[0.22em] text-brand-cream uppercase">Bernardo Micati · Filmmaker &amp; Editor</p>
        </div>
      </section>
      <section aria-label="Anatomia do trabalho" className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2">
        {STOPS.map((s) => (
          <div key={s.id}>
            <p className="font-mono text-[11px] tracking-[0.14em] text-brand-orange uppercase">{PARADAS[s.id].peca}</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-brand-white">{PARADAS[s.id].titulo}</h2>
            <div className="mt-2 text-brand-cream/90">{PARADAS[s.id].corpo}</div>
          </div>
        ))}
      </section>
      <section id="trabalhos" aria-labelledby="trab-titulo" className="mx-auto max-w-5xl px-4 py-12">
        <h2 id="trab-titulo" className="font-display text-3xl font-bold text-brand-white">Trabalhos selecionados</h2>
        {emCuradoria && <p className="mt-2 text-ui-muted">Em curadoria: os primeiros cases entram assim que forem aprovados.</p>}
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="block border border-brand-cream/15 p-5 hover:border-brand-cream/40">
                <span className="font-mono text-[11px] tracking-[0.14em] text-brand-orange uppercase">{c.rotulo}</span>
                <span className="mt-1 block font-display text-xl text-brand-white">{c.titulo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section id="contato" aria-labelledby="cta-titulo" className="mx-auto max-w-5xl px-4 py-16">
        <h2 id="cta-titulo" className="font-display text-4xl font-bold text-brand-white">
          <Proposta>Tem uma ideia? Vamos transformar em imagem.</Proposta>
        </h2>
        <ContatoBotoes className="mt-6" mostrarInstagram />
      </section>
    </div>
  );
}
