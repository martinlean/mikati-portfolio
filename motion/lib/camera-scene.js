// Cena 3D da câmera MIKATI: uma mirrorless genérica, sem marca de fabricante, feita peça por peça.
// Função pura do tempo: render(t) desenha o quadro do segundo t (0..DURATION). Nada depende do quadro anterior,
// então serve ao HyperFrames (render quadro a quadro, fora de ordem) e ao site (scroll -> t).
//
// Roteiro (ver docs/storyboard): abertura → montagem → giro → anatomia (5 paradas) → playback na tela →
// desmontagem → mergulho na lente → túnel dos trabalhos → saída pela traseira → contato.

export const CHAPTERS = [
  { id: "abertura", start: 0, end: 1.5 },
  { id: "montagem", start: 1.5, end: 4.5 },
  { id: "giro", start: 4.5, end: 5.7 },
  { id: "anatomia", start: 5.7, end: 15.7 },
  { id: "playback", start: 15.7, end: 19.7 },
  { id: "desmonte", start: 19.7, end: 22.2 },
  { id: "mergulho", start: 22.2, end: 24.2 },
  { id: "trabalhos", start: 24.2, end: 30.2 },
  { id: "saida", start: 30.2, end: 33.2 },
  { id: "cta", start: 33.2, end: 35.2 },
];
export const DURATION = 35.2;

// Paradas da anatomia: cada uma é uma peça da câmera + uma competência do Bernardo (texto no site).
export const STOPS = [
  { id: "lente", at: 6.7 },
  { id: "servicos", at: 8.7 },
  { id: "segmentos", at: 10.7 },
  { id: "cartao", at: 12.7 },
  { id: "tela", at: 14.7 },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // easeInOutCubic
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, t) => {
  const x = prog(t, a, b);
  return x * x * (3 - 2 * x);
};

// keyframes [[t, value], ...] com easeInOut entre eles; value pode ser número ou array
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const k = ease(prog(t, t0, t1));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}

/** Camadas de fundo (CSS no site, divs no HyperFrames): mesma regra nos dois. */
export function overlays(t) {
  const ground = 1 - ss(22.5, 23.8, t) + ss(30.55, 31.2, t); // cinza de estúdio some dentro da lente e volta na saída
  const flash = ss(29.7, 30.45, t) * (1 - ss(30.55, 31.3, t)); // luz do sensor
  return { ground: clamp(ground), flash: clamp(flash) };
}

/** Em que capítulo / parada está o tempo t. */
// ---------- enquadramento (puro, sem WebGL: usado pelo render e pelo teste de área segura) ----------
const LX = 0.1, LY = -0.03; // centro óptico (lente um pouco à direita, por causa do grip)
const FRONT = 0.21;
/** Tela traseira: tamanho do painel com texto e onde ela fica no mundo quando a câmera está de costas. */
export const SCREEN = { w: 0.72, h: 0.45, local: [0.12, -0.03, -0.241], worldBackZ: 0.241, worldBackX: -0.12 };
/** Área segura: o que tem texto ocupa no máximo esta fração do quadro (o Reels ainda tem faixas de interface). */
export const SAFE = { w: 0.86, h: 0.62 };

/**
 * Distância mínima para um retângulo (largura w, altura h, em unidades da cena) caber na área segura,
 * para o fov vertical e a proporção do quadro. É ela que impede o corte de texto em 9:16.
 */
export function fitDistance(w, h, fovDeg, aspect) {
  const tv = Math.tan((fovDeg * Math.PI) / 360);
  const dW = w / SAFE.w / 2 / (tv * aspect);
  const dH = h / SAFE.h / 2 / tv;
  return Math.max(dW, dH);
}

/** Rotação/posição do conjunto no tempo t. */
export function rigAt(t) {
  const PI = Math.PI;
  const ry = track(
    [[0, -0.75], [1.5, -0.6], [4.5, -0.25], [5.7, 2 * PI + PI / 2], [13.3, 2 * PI + PI / 2], [14.1, 3 * PI], [19.6, 3 * PI], [20.6, 4 * PI], [30.45, 4 * PI], [30.5, 5 * PI], [35.2, 5 * PI + 0.25]],
    t
  );
  const rx = track([[0, 0.28], [4.5, 0.12], [5.7, 0.04], [13.3, 0.04], [14.1, 0], [35.2, 0]], t);
  const y = track([[0, 0.05], [4.5, 0], [35.2, 0]], t);
  return { rx, ry, y };
}

/** Câmera virtual no tempo t para a proporção dada: { pos, look, fov }. */
export function viewAt(t, aspect) {
  const portrait = aspect < 1;
  const w = portrait ? 1.75 : 1; // retrato recua os planos abertos
  const wm = portrait ? 1.25 : 1; // e um pouco os macros
  // planos em que a tela traseira (com texto) aparece de frente: distância = a maior entre a desejada e a que cabe
  const sx = SCREEN.worldBackX, sz = SCREEN.worldBackZ;
  // no retrato a câmera desce no quadro nos planos da tela, deixando a faixa de cima livre para o título
  const ty = portrait ? 0.18 : -0.03;
  // com a câmera deslocada do centro da tela, a altura que precisa caber cresce em 2x o deslocamento
  const oy = Math.abs(ty - -0.03);
  const tela = (base, fov, o = oy) => sz + Math.max(base, fitDistance(SCREEN.w, SCREEN.h + 2 * o, fov, aspect));
  const P = [
    [0, [0.3, 0.4, 7.0 * w], [0.2, 0.25, 0], 28],
    [1.5, [0.25, 0.38, 6.4 * w], [0.15, 0.2, 0], 28],
    [4.5, [0.05, 0.25, 4.3 * w], [0.05, 0.05, 0], 28],
    [5.7, [0.0, 0.35, 4.0 * w], [0, 0.05, 0], 28],
    // anatomia: macros de um lado ao outro do corpo (câmera de perfil)
    [6.15, [0.95, 0.22, 1.05 * wm], [0.55, -0.03, -0.05], 30],
    [7.25, [0.9, 0.24, 1.0 * wm], [0.55, -0.03, -0.05], 30],
    [8.15, [0.2, 1.05, -1.0 * wm], [0.02, 0.42, -0.4], 30],
    [9.25, [0.16, 1.03, -0.98 * wm], [0.02, 0.42, -0.4], 30],
    [10.15, [-0.2, 1.0, 1.0 * wm], [-0.04, 0.42, 0.28], 30],
    [11.25, [-0.24, 0.98, 0.98 * wm], [-0.04, 0.42, 0.28], 30],
    [12.15, [-0.3, 0.02, 1.75 * wm], [0.15, -0.11, 0.7], 30],
    [13.25, [-0.33, 0.0, 1.7 * wm], [0.15, -0.11, 0.7], 30],
    // tela traseira (menu do processo) e playback: sempre inteira na área segura
    [14.15, [sx, ty, tela(1.06, 30)], [sx, ty, 0.2], 30],
    [15.25, [sx, ty, tela(1.04, 30)], [sx, ty, 0.2], 30],
    [15.7, [sx, ty, tela(1.2, 30)], [sx, ty, 0.2], 30],
    [19.5, [sx, ty, tela(0.92, 30)], [sx, ty, 0.2], 30],
    // desmontagem: recua de frente, eixo óptico no centro
    [20.6, [LX, LY + 0.05, 4.6 * w], [LX, LY, -5], 30],
    [22.2, [LX, LY, 4.2 * Math.min(w, 1.2)], [LX, LY, -5], 30],
    // mergulho: atravessa os elementos
    [24.2, [LX, LY, -0.6], [LX, LY, -5.6], 52],
    // túnel dos trabalhos
    [30.2, [LX, LY, -11.4], [LX, LY, -16.4], 52],
    // saída pela traseira: começa com a tela inteira no quadro e recua
    [30.45, [LX, LY, -11.6], [LX, LY, -16.6], 52],
    [30.5, [sx, -0.03, tela(0.6, 32, 0)], [sx, -0.03, 0], 32],
    [33.2, [-0.35, 0.2, Math.max(2.7 * w, tela(2.4, 30, 0.03))], [-0.12, 0, 0], 30],
    // contato: a câmera de costas vai para a esquerda do quadro (no retrato, para cima)
    [35.2, [0.25, 0.15, 3.0 * w], portrait ? [-0.12, -0.3, 0] : [0.55, 0, 0], 30],
  ];
  return {
    pos: track(P.map((k) => [k[0], k[1]]), t),
    look: track(P.map((k) => [k[0], k[2]]), t),
    fov: track(P.map((k) => [k[0], k[3]]), t),
  };
}

export function chapterAt(t) {
  return CHAPTERS.find((c) => t < c.end) ?? CHAPTERS[CHAPTERS.length - 1];
}

// PRNG com semente (determinístico)
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(THREE, w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.anisotropy = 8;
  return tex;
}

const MONO = "'IBM Plex Mono', ui-monospace, Menlo, monospace";
const DISPLAY = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif";

/**
 * opts: { THREE, RoomEnvironment, RoundedBoxGeometry, canvas, width, height, pixelRatio, logoUrl,
 *         slides: [{ title, label, image? }]  // o que a tela traseira mostra no playback
 *         processo: [string, string, string] }
 */
export async function createCameraScene(opts) {
  const { THREE, RoomEnvironment, RoundedBoxGeometry, canvas, logoUrl } = opts;
  let width = opts.width || 1920;
  let height = opts.height || 1080;
  const ORANGE = 0xd9532f;
  const slides = (opts.slides && opts.slides.length ? opts.slides : [{ title: "Em curadoria", label: "TRABALHOS" }]).slice(0, 8);
  const processo = opts.processo || ["Entendimento", "Direção e captação", "Edição e finalização"];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(opts.pixelRatio || 1);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();

  // Ambiente de estúdio: sala escurecida + softboxes neutras + um rebatedor laranja sutil (acento da marca nos reflexos,
  // sem deixar o corpo marrom sobre o cinza de estúdio).
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  const room = new RoomEnvironment();
  room.traverse((o) => {
    if (o.isLight) o.intensity *= 0.18;
    if (o.material && o.material.emissiveIntensity) o.material.emissiveIntensity *= 0.18;
  });
  studio.add(room);
  for (const [deg, w, intensity, color] of [
    [-40, 2.2, 6, 0xffffff],
    [130, 3.2, 6, 0xfff0e0],
    [20, 1.2, 3, 0xf4f1ec],
    [-150, 0.9, 1.6, ORANGE],
  ]) {
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.6, 7),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    const a = THREE.MathUtils.degToRad(deg);
    strip.position.set(6 * Math.sin(a), 1.5, 6 * Math.cos(a));
    strip.lookAt(0, 0, 0);
    studio.add(strip);
  }
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  scene.environmentIntensity = 0.85;

  const key = new THREE.DirectionalLight(0xfff2e6, 2.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe6d8, 2.6);
  rim.position.set(4, 2, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(0, -3, 3);
  scene.add(fill);

  const view = new THREE.PerspectiveCamera(28, width / height, 0.01, 100);

  // ---------- texturas ----------
  const leatherN = canvasTex(
    THREE, 512, 512,
    (g, w, h) => {
      const r = mulberry32(7);
      g.fillStyle = "rgb(128,128,255)";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const x = r() * w, y = r() * h, s = 1 + r() * 3;
        g.fillStyle = `rgb(${Math.floor(128 + (r() - 0.5) * 90)},${Math.floor(128 + (r() - 0.5) * 90)},255)`;
        g.beginPath();
        g.arc(x, y, s, 0, Math.PI * 2);
        g.fill();
      }
    },
    { srgb: false, repeat: [3, 2] }
  );
  const ribN = canvasTex(
    THREE, 512, 64,
    (g, w, h) => {
      for (let x = 0; x < w; x += 8) {
        const grad = g.createLinearGradient(x, 0, x + 8, 0);
        grad.addColorStop(0, "rgb(40,128,255)");
        grad.addColorStop(0.5, "rgb(128,128,255)");
        grad.addColorStop(1, "rgb(216,128,255)");
        g.fillStyle = grad;
        g.fillRect(x, 0, 8, h);
      }
    },
    { srgb: false, repeat: [12, 1] }
  );
  const knurlN = canvasTex(
    THREE, 256, 256,
    (g, w, h) => {
      g.fillStyle = "rgb(128,128,255)";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgb(60,60,255)";
      g.lineWidth = 3;
      for (let i = -w; i < w * 2; i += 12) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
        g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke();
      }
    },
    { srgb: false, repeat: [16, 1] }
  );
  const pcbMap = canvasTex(THREE, 512, 512, (g, w, h) => {
    const r = mulberry32(21);
    g.fillStyle = "#1d5e36";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#3fae68";
    g.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      let x = r() * w, y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        if (r() > 0.5) x += (r() - 0.5) * 160;
        else y += (r() - 0.5) * 160;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      g.fillStyle = i % 3 ? "#111" : "#2b2b2b";
      g.fillRect(r() * w, r() * h, 30 + r() * 70, 20 + r() * 50);
    }
    for (let i = 0; i < 160; i++) {
      g.fillStyle = "#d8c27a";
      g.beginPath();
      g.arc(r() * w, r() * h, 2.5, 0, Math.PI * 2);
      g.fill();
    }
  });
  const lensText = canvasTex(THREE, 2048, 128, (g, w, h) => {
    g.fillStyle = "#0c0c0c";
    g.fillRect(0, 0, w, h);
    g.font = `500 56px ${MONO}`;
    g.textBaseline = "middle";
    g.fillStyle = "#e8e4dc";
    g.fillText("35 mm   1:1.8", 120, h / 2);
    g.fillStyle = "#D9532F";
    g.fillText("•", 640, h / 2);
    g.fillStyle = "#e8e4dc";
    g.fillText("Ø 58", 720, h / 2);
    g.fillText("MIKATI OPTICS", 1250, h / 2);
  });
  const scaleText = canvasTex(THREE, 2048, 96, (g, w, h) => {
    g.fillStyle = "#121212";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#cfcac2";
    g.font = `500 40px ${MONO}`;
    g.textBaseline = "middle";
    ["∞", "5", "2", "1", "0.7", "0.5", "0.3 m"].forEach((s, i) => g.fillText(s, 200 + i * 150, h / 2));
  });
  // topo dos dials: rótulos em volta (serviços e segmentos), lidos de cima
  const dialTop = (labels, accent) =>
    canvasTex(THREE, 512, 512, (g, w) => {
      const c = w / 2;
      g.fillStyle = "#1e1d1c";
      g.fillRect(0, 0, w, w);
      g.strokeStyle = "#3a3836";
      g.lineWidth = 6;
      g.beginPath();
      g.arc(c, c, c - 40, 0, Math.PI * 2);
      g.stroke();
      g.font = `600 44px ${MONO}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      labels.forEach((s, i) => {
        const a = (i / labels.length) * Math.PI * 2 - Math.PI / 2;
        g.save();
        g.translate(c + Math.cos(a) * (c - 105), c + Math.sin(a) * (c - 105));
        g.rotate(a + Math.PI / 2);
        g.fillStyle = i === 0 ? accent : "#e8e4dc";
        g.fillText(s, 0, 0);
        g.restore();
      });
      g.fillStyle = "#2a2928";
      g.beginPath();
      g.arc(c, c, 70, 0, Math.PI * 2);
      g.fill();
    });
  const cardLabel = canvasTex(THREE, 512, 384, (g, w, h) => {
    g.fillStyle = "#141414";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#D9532F";
    g.fillRect(0, 0, w, 110);
    g.fillStyle = "#141414";
    g.font = `700 64px ${DISPLAY}`;
    g.fillText("MIKATI", 30, 80);
    g.fillStyle = "#ECE9E2";
    g.font = `600 92px ${DISPLAY}`;
    g.fillText("128 GB", 30, 250);
    g.font = `500 34px ${MONO}`;
    g.fillText("V90 · 4K RAW", 30, 330);
  });

  // tela traseira: textura desenhada conforme o estado (playback, processo, CTA)
  const scr = document.createElement("canvas");
  scr.width = 1024;
  scr.height = 640;
  const sg = scr.getContext("2d");
  const screenTex = new THREE.CanvasTexture(scr);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const slideImgs = await Promise.all(
    slides.map(
      (s) =>
        new Promise((res) => {
          if (!s.image) return res(null);
          const im = new Image();
          im.crossOrigin = "anonymous";
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = s.image;
        })
    )
  );
  function hudFrame(label) {
    sg.strokeStyle = "rgba(236,233,226,.8)";
    sg.lineWidth = 5;
    const L = 46, m = 28;
    for (const [x, y, dx, dy] of [[m, m, 1, 1], [1024 - m, m, -1, 1], [m, 640 - m, 1, -1], [1024 - m, 640 - m, -1, -1]]) {
      sg.beginPath();
      sg.moveTo(x, y + dy * L);
      sg.lineTo(x, y);
      sg.lineTo(x + dx * L, y);
      sg.stroke();
    }
    sg.font = `500 26px ${MONO}`;
    sg.fillStyle = "#ECE9E2";
    sg.textBaseline = "middle";
    sg.fillText(label, 58, 64);
  }
  function drawScreen(state) {
    const [kind, arg, arg2] = state.split(":");
    sg.globalAlpha = 1;
    sg.fillStyle = "#050608";
    sg.fillRect(0, 0, 1024, 640);
    if (kind === "off") return;
    if (kind === "processo") {
      const ativo = Number(arg);
      hudFrame("MENU  ·  PROCESSO");
      sg.font = `600 54px ${DISPLAY}`;
      processo.forEach((s, i) => {
        const y = 210 + i * 120;
        if (i === ativo) {
          sg.fillStyle = "#D9532F";
          sg.fillRect(58, y - 52, 908, 100);
        }
        sg.fillStyle = i === ativo ? "#141414" : "#ECE9E2";
        sg.font = `500 30px ${MONO}`;
        sg.fillText(String(i + 1).padStart(2, "0"), 88, y);
        sg.font = `600 54px ${DISPLAY}`;
        sg.fillText(s, 170, y + 2);
      });
      return;
    }
    if (kind === "play") {
      const i = Number(arg);
      const p = Number(arg2) / 20;
      const s = slides[i];
      const im = slideImgs[i];
      if (im) {
        const r = Math.max(1024 / im.width, 640 / im.height);
        sg.drawImage(im, (1024 - im.width * r) / 2, (640 - im.height * r) / 2, im.width * r, im.height * r);
      } else {
        const grad = sg.createLinearGradient(0, 0, 1024, 640);
        grad.addColorStop(0, "#2a1d18");
        grad.addColorStop(1, "#0b0b0b");
        sg.fillStyle = grad;
        sg.fillRect(0, 0, 1024, 640);
        sg.fillStyle = "rgba(217,83,47,.9)";
        sg.font = `500 26px ${MONO}`;
        sg.fillText(s.label.toUpperCase(), 60, 300);
        sg.fillStyle = "#ECE9E2";
        sg.font = `700 76px ${DISPLAY}`;
        sg.fillText(s.title, 58, 380);
      }
      const shade = sg.createLinearGradient(0, 420, 0, 640);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(1, "rgba(0,0,0,.75)");
      sg.fillStyle = shade;
      sg.fillRect(0, 420, 1024, 220);
      hudFrame(`▶  ${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`);
      sg.fillStyle = "rgba(236,233,226,.35)";
      sg.fillRect(58, 572, 908, 6);
      sg.fillStyle = "#D9532F";
      sg.fillRect(58, 572, 908 * p, 6);
      sg.fillStyle = "#ECE9E2";
      sg.font = `500 26px ${MONO}`;
      sg.fillText(im ? `${s.label.toUpperCase()}  ·  ${s.title}` : "", 58, 530);
      return;
    }
    if (kind === "cta") {
      sg.fillStyle = "#141414";
      sg.fillRect(0, 0, 1024, 640);
      hudFrame("REC  ●");
      sg.fillStyle = "#ECE9E2";
      sg.font = `700 92px ${DISPLAY}`;
      sg.textAlign = "center";
      sg.fillText("VAMOS", 512, 270);
      sg.fillText("CRIAR ALGO?", 512, 370);
      sg.textAlign = "left";
      sg.fillStyle = "#D9532F";
      sg.beginPath();
      sg.arc(512, 480, 14, 0, Math.PI * 2);
      sg.fill();
    }
  }
  let screenState = "";
  function screenStateAt(t) {
    if (t >= 30.4) return "cta";
    if (t >= 13.9 && t < 15.7) return `processo:${Math.min(2, Math.floor(prog(t, 13.9, 15.5) * 3))}`;
    if (t >= 15.7 && t < 19.9) {
      const x = prog(t, 15.8, 19.6) * slides.length;
      const i = Math.min(slides.length - 1, Math.floor(x));
      return `play:${i}:${Math.round(clamp(x - i) * 20)}`;
    }
    return "off";
  }

  // ---------- materiais ----------
  const M = {
    body: new THREE.MeshPhysicalMaterial({ color: 0x101010, roughness: 0.66, normalMap: leatherN, normalScale: new THREE.Vector2(0.35, 0.35), clearcoat: 0.15, clearcoatRoughness: 0.6 }),
    plastic: new THREE.MeshPhysicalMaterial({ color: 0x1b1b1b, roughness: 0.4, metalness: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
    top: new THREE.MeshPhysicalMaterial({ color: 0x242322, roughness: 0.32, metalness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xd6d2cb, metalness: 1, roughness: 0.32 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a2928, metalness: 0.85, roughness: 0.42 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0e0e0e, roughness: 0.85, normalMap: ribN, normalScale: new THREE.Vector2(1.2, 1.2) }),
    knurl: new THREE.MeshStandardMaterial({ color: 0x2b2a29, metalness: 0.8, roughness: 0.45, normalMap: knurlN }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x05060a, roughness: 0.03, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [180, 620], envMapIntensity: 1.6 }),
    element: new THREE.MeshPhysicalMaterial({ color: 0x9fb4d8, roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.42, clearcoat: 1, iridescence: 0.8, iridescenceThicknessRange: [200, 700], side: THREE.DoubleSide }),
    pcb: new THREE.MeshStandardMaterial({ map: pcbMap, roughness: 0.55, metalness: 0.2 }),
    sensor: new THREE.MeshPhysicalMaterial({ color: 0x4b3a8a, roughness: 0.08, metalness: 0.6, iridescence: 1, iridescenceThicknessRange: [300, 900] }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc9a04a, metalness: 1, roughness: 0.3 }),
    screen: new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    orange: new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.35, metalness: 0.1, emissive: ORANGE, emissiveIntensity: 0.25 }),
    lensText: new THREE.MeshStandardMaterial({ map: lensText, roughness: 0.5, metalness: 0.2 }),
    scaleText: new THREE.MeshStandardMaterial({ map: scaleText, roughness: 0.6 }),
    blade: new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }),
    card: new THREE.MeshStandardMaterial({ map: cardLabel, roughness: 0.4 }),
  };

  // ---------- geometria ----------
  // Coordenadas: x = largura (grip à esquerda de quem olha de frente), y = altura, z = para frente (lente).
  const rig = new THREE.Group();
  scene.add(rig);
  const parts = [];
  const rnd = mulberry32(1987);
  // off = deslocamento explodido [x,y,z]; rot = rotação explodida; order = ordem de entrada na montagem
  function part(obj, off, rot, order, lens = -1) {
    rig.add(obj);
    parts.push({ obj, off: new THREE.Vector3(...off), rot: new THREE.Vector3(...rot), order, lens, phase: rnd() * Math.PI * 2 });
    return obj;
  }
  const group = (...meshes) => {
    const g = new THREE.Group();
    meshes.forEach((m) => g.add(m));
    return g;
  };
  const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...p);
    m.rotation.set(...r);
    return m;
  };
  const cyl = (rt, rb, h, seg = 96, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
  const X90 = [Math.PI / 2, 0, 0];
  const anchors = {}; // pontos que o site projeta na tela para as etiquetas

  // Internos
  part(group(mesh(new THREE.BoxGeometry(0.62, 0.46, 0.02), M.pcb), mesh(new THREE.BoxGeometry(0.1, 0.06, 0.03), M.gold, [0.2, -0.15, 0.02])), [-0.15, 0.95, -0.55], [0.5, 0.6, -0.4], 0).position.set(0, -0.02, -0.08);
  const sensor = group(mesh(new THREE.BoxGeometry(0.3, 0.24, 0.03), M.dark), mesh(new THREE.BoxGeometry(0.22, 0.16, 0.012), M.sensor, [0, 0, 0.018]));
  part(sensor, [0.55, 0.55, 0.35], [-0.3, 0.8, 0.3], 1).position.set(LX, LY, 0.06);
  part(mesh(new RoundedBoxGeometry(0.14, 0.5, 0.26, 3, 0.02), M.dark), [-1.05, -0.55, 0.2], [0.2, -0.5, 0.9], 2).position.set(-0.48, -0.08, -0.02);
  {
    const shutter = group(mesh(new THREE.BoxGeometry(0.34, 0.3, 0.015), M.metal));
    for (let i = 0; i < 5; i++) shutter.add(mesh(new THREE.BoxGeometry(0.3, 0.045, 0.006), M.dark, [0, -0.11 + i * 0.055, 0.012]));
    part(shutter, [0.95, 0.05, 0.6], [0.1, -0.9, 0.2], 3).position.set(LX, LY, 0.11);
  }

  // Corpo, chapa superior
  part(mesh(new RoundedBoxGeometry(1.3, 0.78, 0.4, 6, 0.08), M.body), [0, -0.08, -0.25], [0.15, -0.35, 0.05], 4);
  part(mesh(new RoundedBoxGeometry(1.26, 0.1, 0.36, 4, 0.03), M.top), [0.0, 0.55, -0.3], [-0.2, 0.3, 0.1], 5).position.set(0, 0.36, 0);
  // Lateral direita: tampas de conectores e argola da alça
  {
    const side = group(
      mesh(new RoundedBoxGeometry(0.02, 0.2, 0.22, 2, 0.008), M.plastic, [0, 0.08, -0.02]),
      mesh(new RoundedBoxGeometry(0.02, 0.14, 0.22, 2, 0.008), M.plastic, [0, -0.14, -0.02]),
      mesh(new THREE.TorusGeometry(0.035, 0.008, 12, 32), M.metal, [0.012, 0.3, 0.02], [0, Math.PI / 2, 0])
    );
    side.position.set(0.655, 0, 0);
    part(side, [0.9, -0.2, -0.3], [0.3, 0.6, 0.2], 6);
  }
  // Grip com a porta do cartão (abre na parada "cartão")
  const doorPivot = new THREE.Group();
  const sdCard = mesh(new THREE.BoxGeometry(0.01, 0.12, 0.16), M.card, [-0.11, -0.1, 0.0]);
  {
    const grip = group(mesh(new RoundedBoxGeometry(0.3, 0.74, 0.3, 6, 0.12), M.body));
    doorPivot.position.set(-0.157, -0.1, -0.1);
    doorPivot.add(mesh(new RoundedBoxGeometry(0.012, 0.26, 0.2, 2, 0.006), M.plastic, [0, 0, 0.1]));
    doorPivot.add(mesh(new THREE.BoxGeometry(0.004, 0.02, 0.08), M.metal, [-0.008, 0.08, 0.1]));
    grip.add(doorPivot, sdCard);
    grip.position.set(-0.5, -0.02, 0.17);
    part(grip, [-0.95, 0.1, 0.45], [0.3, 0.6, -0.4], 7);
    anchors.cartao = sdCard;
  }
  // Visor (corcova) com o logotipo oficial
  {
    const s = new THREE.Shape();
    s.moveTo(-0.24, 0);
    s.lineTo(0.24, 0);
    s.lineTo(0.16, 0.22);
    s.lineTo(-0.16, 0.22);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
    geo.translate(0, 0, -0.17);
    const hump = group(mesh(geo, M.top));
    if (logoUrl) {
      const tex = await new THREE.TextureLoader().loadAsync(logoUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      hump.add(mesh(new THREE.PlaneGeometry(0.26, 0.26 * (521 / 2048)), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), [0, 0.1, 0.188]));
    }
    hump.add(mesh(new THREE.BoxGeometry(0.2, 0.018, 0.2), M.metal, [0, 0.235, 0]));
    // ocular atrás do visor
    hump.add(mesh(new RoundedBoxGeometry(0.2, 0.14, 0.06, 3, 0.02), M.plastic, [0, 0.11, -0.2]));
    hump.position.set(LX, 0.41, 0);
    part(hump, [0.1, 0.95, 0.15], [-0.4, 0.2, 0.25], 8);
  }
  // Dials: comando (serviços) e modos (segmentos); giram nas paradas da anatomia
  const SERV = ["CAP", "EDI", "CON", "FOT"];
  const SEGS = ["C&E", "EVT", "AUT", "I&H", "P&L"];
  const dial = (r, h, labels) => {
    const g = group(mesh(cyl(r, r, h), M.knurl));
    const top = mesh(new THREE.CircleGeometry(r * 0.96, 64), new THREE.MeshStandardMaterial({ map: dialTop(labels, "#D9532F"), roughness: 0.45, metalness: 0.4 }), [0, h / 2 + 0.002, 0], [-Math.PI / 2, 0, 0]);
    g.add(top);
    g.add(mesh(new THREE.ConeGeometry(0.008, 0.02, 3), M.orange, [0, h / 2 + 0.004, -(r + 0.012)], [-Math.PI / 2, 0, 0])); // marcador fixo
    g.userData.top = top;
    return g;
  };
  const dServ = dial(0.09, 0.06, SERV);
  dServ.position.set(0.42, 0.44, 0.02);
  part(dServ, [0.85, 0.75, 0.1], [0.8, 0.2, 0.6], 9);
  anchors.servicos = dServ;
  const dSeg = dial(0.085, 0.055, SEGS);
  dSeg.position.set(-0.3, 0.44, -0.04);
  part(dSeg, [-0.8, 0.85, -0.1], [-0.7, 0.4, 0.5], 10);
  anchors.segmentos = dSeg;
  {
    const sb = group(mesh(cyl(0.055, 0.06, 0.03), M.metal), mesh(cyl(0.038, 0.038, 0.035), M.dark, [0, 0.01, 0]));
    sb.position.set(-0.5, 0.39, 0.2);
    sb.rotation.x = -0.25;
    part(sb, [-0.9, 1.0, 0.4], [1.1, 0.5, 0.3], 11);
    part(mesh(cyl(0.018, 0.018, 0.01, 32), M.orange, [0.52, 0.26, FRONT + 0.003], X90), [1.1, 0.4, 0.8], [0, 0, 0], 12);
  }
  // Tela traseira (viva)
  {
    const back = group(
      mesh(new RoundedBoxGeometry(0.8, 0.52, 0.04, 3, 0.015), M.plastic),
      mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), M.screen, [0, 0, 0.021])
    );
    back.position.set(0.12, -0.03, -0.22);
    back.rotation.y = Math.PI;
    part(back, [0.15, -0.3, -1.1], [0.4, 0.4, 0.2], 13);
    anchors.tela = back;
  }

  // ---------- lente (na desmontagem, as peças se alinham no eixo óptico e viram o túnel) ----------
  let lensIdx = 0;
  function lensPart(obj, z, off, order) {
    obj.position.set(LX, LY, z);
    return part(obj, [off[0] * 0.9, off[1] + 0.25, off[2] * 0.55], [rnd() * 0.6 - 0.3, rnd() * 0.6 - 0.3, rnd() * 1.2], order, lensIdx++);
  }
  lensPart(group(mesh(new THREE.TorusGeometry(0.29, 0.014, 16, 96), M.metal), mesh(cyl(0.3, 0.3, 0.02, 96, true), M.metal, [0, 0, 0], X90)), FRONT + 0.012, [0.05, 0.0, 0.55], 14);
  lensPart(mesh(cyl(0.285, 0.29, 0.12, 96, true), M.plastic, [0, 0, 0], X90), FRONT + 0.08, [0.1, -0.1, 0.85], 15);
  // diafragma: 8 lâminas que abrem no mergulho
  const blades = [];
  {
    const iris = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.2, 0.02);
    s.quadraticCurveTo(0.22, 0.1, 0.12, 0.16);
    s.lineTo(0, 0.06);
    s.closePath();
    const bg = new THREE.ShapeGeometry(s);
    for (let i = 0; i < 8; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.z = (i / 8) * Math.PI * 2;
      const b = mesh(bg, M.blade);
      pivot.add(b);
      iris.add(pivot);
      blades.push(b);
    }
    lensIdx++;
    lensPart(iris, FRONT + 0.15, [-0.4, 0.6, 0.9], 16);
  }
  lensPart(mesh(cyl(0.305, 0.305, 0.16, 96, true), M.rubber, [0, 0, 0], X90), FRONT + 0.22, [0.3, -0.35, 1.15], 17);
  lensPart(mesh(cyl(0.292, 0.292, 0.05, 96, true), M.scaleText, [0, 0, 0], [Math.PI / 2, -0.9, 0]), FRONT + 0.325, [0.45, -0.1, 1.35], 18);
  const focusRing = lensPart(mesh(cyl(0.3, 0.3, 0.08, 96, true), M.knurl, [0, 0, 0], X90), FRONT + 0.39, [0.6, 0.3, 1.55], 19);
  anchors.lente = focusRing;
  lensPart(group(mesh(cyl(0.31, 0.3, 0.07, 96, true), M.plastic, [0, 0, 0], X90), mesh(cyl(0.312, 0.312, 0.03, 96, true), M.lensText, [0, 0, 0], [Math.PI / 2, 1.2, 0])), FRONT + 0.465, [0.8, -0.05, 1.8], 20);
  [0.16, 0.24, 0.32].forEach((z, i) =>
    lensPart(mesh(new THREE.SphereGeometry(0.24, 48, 16, 0, Math.PI * 2, 0, 0.45), M.element, [0, 0, 0], [Math.PI / 2, 0, 0]), FRONT + z, [0.2 + i * 0.25, 0.55 - i * 0.2, 1.0 + i * 0.35], 21 + i)
  );
  const front = group(
    mesh(new THREE.TorusGeometry(0.235, 0.025, 16, 96), M.dark),
    mesh(new THREE.SphereGeometry(0.235, 64, 24, 0, Math.PI * 2, 0, 0.55), M.glass, [0, 0, -0.06], [Math.PI / 2, 0, 0]),
    mesh(new THREE.CircleGeometry(0.2, 64), M.glass, [0, 0, -0.08])
  );
  lensPart(front, FRONT + 0.5, [1.0, 0.25, 2.1], 24);
  const lensCount = lensIdx;

  const maxOrder = Math.max(...parts.map((p) => p.order));
  for (const p of parts) p.obj.userData.base = { p: p.obj.position.clone(), r: p.obj.rotation.clone() };

  // ---------- túnel (interior da óptica, onde passam os trabalhos) ----------
  const tunnel = new THREE.Group();
  {
    const ringA = new THREE.MeshBasicMaterial({ color: 0xece9e2, transparent: true, opacity: 0.22 });
    const ringB = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.35 });
    for (let i = 0; i < 28; i++) {
      const r = 1.05 + (i % 3) * 0.08;
      const ring = mesh(new THREE.TorusGeometry(r, i % 4 === 0 ? 0.012 : 0.005, 8, 128), i % 4 === 0 ? ringB : ringA, [LX, LY, -0.8 - i * 0.45]);
      tunnel.add(ring);
    }
    const glow = mesh(new THREE.PlaneGeometry(2.4, 1.8), M.sensor, [LX, LY, -13.6]);
    tunnel.add(glow);
  }
  scene.add(tunnel);

  // ---------- sombra de contato (capítulos de estúdio) ----------
  // Plano com textura radial sob a câmera: custo zero por quadro (só opacidade e giro acompanham o tempo).
  const shadowTex = canvasTex(THREE, 256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, "rgba(20,18,16,0.62)");
    gr.addColorStop(0.35, "rgba(20,18,16,0.34)");
    gr.addColorStop(0.7, "rgba(20,18,16,0.08)");
    gr.addColorStop(1, "rgba(20,18,16,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  const shadowPivot = new THREE.Group();
  shadowPivot.position.y = -0.62;
  shadowPivot.add(shadow);
  shadowPivot.renderOrder = -1;
  scene.add(shadowPivot);

  // ---------- render(t) ----------
  const tmp = new THREE.Vector3();
  function render(t) {
    t = clamp(t, 0, DURATION);

    // montagem (1 = explodida, 0 = montada) e desmontagem (0..1)
    const dis = ease(prog(t, 20.4, 22.0)) * (1 - ease(prog(t, 26, 29)));
    for (const p of parts) {
      const s = 1.5 + (p.order / maxOrder) * 2.0;
      const k = 1 - ease(prog(t, s, s + 1.0));
      const float = k * 0.035;
      const b = p.obj.userData.base;
      tmp.copy(p.off).multiplyScalar(k);
      let dx = 0, dy = 0, dz = 0;
      if (dis > 0) {
        if (p.lens >= 0) dz = dis * (0.3 + p.lens * 0.2); // elementos em fila no eixo óptico
        else {
          // peças do corpo saem em direção radial (para fora do quadro), longe do eixo do mergulho
          const ox = p.off.x, oy = p.off.y + (p.off.y >= 0 ? 0.3 : -0.3);
          const n = Math.hypot(ox, oy) || 1;
          dx = (ox / n) * 3.2 * dis;
          dy = (oy / n) * 3.2 * dis;
          dz = -0.6 * dis;
        }
      }
      p.obj.position.set(
        b.p.x + tmp.x + dx + Math.sin(t * 0.9 + p.phase) * float,
        b.p.y + tmp.y + dy + Math.cos(t * 0.7 + p.phase) * float,
        b.p.z + tmp.z + dz
      );
      const rk = p.lens >= 0 ? k : k + dis * 0.8;
      p.obj.rotation.set(b.r.x + p.rot.x * rk, b.r.y + p.rot.y * rk, b.r.z + p.rot.z * rk);
    }
    // dials giram nas paradas
    dServ.userData.top.rotation.z = -track([[7.6, 0], [8.1, 0], [8.4, 1], [8.7, 1], [9.0, 2], [9.3, 2], [9.6, 3], [10, 3]], t) * ((Math.PI * 2) / 4);
    dSeg.userData.top.rotation.z = -track([[9.6, 0], [10.0, 0], [10.25, 1], [10.5, 2], [10.75, 3], [11.0, 4], [12, 4]], t) * ((Math.PI * 2) / 5);
    // porta do cartão abre, cartão desliza
    const door = track([[11.9, 0], [12.4, 1], [13.3, 1], [13.7, 0]], t);
    doorPivot.rotation.y = -1.7 * door;
    sdCard.position.x = -0.11 - 0.15 * track([[12.2, 0], [12.6, 1], [13.2, 1], [13.6, 0]], t);
    // diafragma abre no mergulho
    const open = ss(22.5, 23.5, t);
    blades.forEach((b) => {
      b.position.set(0.02 + open * 0.2, 0, 0);
      b.rotation.z = 0.5 - open * 0.9;
    });

    // conjunto: giro rápido até o perfil, de costas no playback, de frente na desmontagem, de costas na saída
    const { rx, ry, y: rigY } = rigAt(t);
    rig.rotation.set(rx, ry, 0);
    rig.position.y = rigY;
    rig.visible = !(t > 24.6 && t < 30.45);
    tunnel.visible = t > 23.0 && t < 30.5;
    // sombra: some na desmontagem e dentro da lente (segue o fundo de estúdio), mais fraca com as peças soltas
    const assembled = 1 - 0.55 * (1 - ease(prog(t, 1.5, 4.5)));
    const sOp = overlays(t).ground * (1 - clamp(dis * 4)) * assembled;
    shadowMat.opacity = sOp;
    shadowPivot.visible = sOp > 0.01;
    shadowPivot.rotation.y = ry;

    // câmera virtual (enquadramento puro em viewAt, testado por motion/qa/area-segura.mjs)
    const v = viewAt(t, width / height);
    view.position.set(...v.pos);
    view.lookAt(...v.look);
    view.fov = v.fov;
    view.aspect = width / height;
    view.updateProjectionMatrix();

    const la = track([[0, -0.9], [35.2, 2.4]], t);
    key.position.set(Math.sin(la) * 5, 4, Math.cos(la) * 5);

    const st = screenStateAt(t);
    if (st !== screenState) {
      screenState = st;
      drawScreen(st);
      screenTex.needsUpdate = true;
    }
    renderer.render(scene, view);
  }

  /** Posição na tela (px do canvas em CSS) de uma peça, para as etiquetas do site. */
  const v = new THREE.Vector3();
  function project(name) {
    const o = anchors[name];
    if (!o) return null;
    o.updateWorldMatrix(true, false);
    o.getWorldPosition(v);
    v.project(view);
    return { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height, visible: v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 };
  }

  function setSize(w, h, pr) {
    width = w;
    height = h;
    if (pr) renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
  }

  if (renderer.compileAsync) await renderer.compileAsync(scene, view);
  render(0);
  return { render, setSize, project, renderer, DURATION, CHAPTERS, STOPS, lensCount };
}
