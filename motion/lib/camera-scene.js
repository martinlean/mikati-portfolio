// Cena 3D da câmera MIKATI: uma mirrorless genérica, sem marca de fabricante, feita peça por peça.
// Função pura do tempo: render(t) desenha o quadro do segundo t (0..DURATION). Nada depende do quadro anterior,
// então serve ao HyperFrames (render quadro a quadro, fora de ordem) e ao site (scroll -> t).
//
// Linha do tempo (segundos):
//   0.0 – 1.4  explodida, peças flutuando
//   1.4 – 5.0  montagem (peças entram em sequência)
//   5.0 – 8.0  giro + aproximação de detalhes
//   8.0 – 11.4 mergulho na lente (dolly até o vidro)
//  11.4 – 12.0 o vidro ocupa o quadro (o site abre a íris aqui)

export const DURATION = 12;
export const ACTS = [
  { id: "explodida", start: 0, end: 1.4 },
  { id: "montagem", start: 1.4, end: 5.0 },
  { id: "giro", start: 5.0, end: 8.0 },
  { id: "lente", start: 8.0, end: 11.4 },
  { id: "mergulho", start: 11.4, end: 12.0 },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // easeInOutCubic
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;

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

// PRNG com semente (determinístico)
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(THREE, w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
  tex.anisotropy = 8;
  return tex;
}

export async function createCameraScene(opts) {
  const { THREE, RoomEnvironment, RoundedBoxGeometry, canvas, logoUrl } = opts;
  let width = opts.width || 1920;
  let height = opts.height || 1080;
  const ORANGE = 0xd9532f;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(opts.pixelRatio || 1);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();

  // Ambiente de estúdio: sala escurecida + duas faixas de softbox brancas + rebatedor laranja (a cor da marca
  // aparece nos reflexos do metal e do vidro, como no fundo).
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  const room = new RoomEnvironment();
  room.traverse((o) => {
    if (o.isLight) o.intensity *= 0.18;
    if (o.material && o.material.emissiveIntensity) o.material.emissiveIntensity *= 0.18;
  });
  studio.add(room);
  const strips = [
    [-40, 2.2, 6, 0xffffff],
    [130, 3.2, 6, 0xfff0e0],
    [20, 1.2, 3, ORANGE],
    [-150, 1.6, 4, ORANGE],
  ];
  for (const [deg, w, intensity, color] of strips) {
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
  const rim = new THREE.DirectionalLight(0xffb08a, 3.0);
  rim.position.set(4, 2, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(0, -3, 3);
  scene.add(fill);

  const view = new THREE.PerspectiveCamera(28, width / height, 0.01, 100);

  // ---------- texturas ----------
  const leatherN = canvasTex(THREE, 512, 512, (g, w, h) => {
    const r = mulberry32(7);
    g.fillStyle = "rgb(128,128,255)"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const x = r() * w, y = r() * h, s = 1 + r() * 3;
      const dx = Math.floor(128 + (r() - 0.5) * 90), dy = Math.floor(128 + (r() - 0.5) * 90);
      g.fillStyle = `rgb(${dx},${dy},255)`;
      g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
    }
  }, { srgb: false, repeat: [3, 2] });

  const ribN = canvasTex(THREE, 512, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 8) {
      const grad = g.createLinearGradient(x, 0, x + 8, 0);
      grad.addColorStop(0, "rgb(40,128,255)"); grad.addColorStop(0.5, "rgb(128,128,255)"); grad.addColorStop(1, "rgb(216,128,255)");
      g.fillStyle = grad; g.fillRect(x, 0, 8, h);
    }
  }, { srgb: false, repeat: [12, 1] });

  const knurlN = canvasTex(THREE, 256, 256, (g, w, h) => {
    g.fillStyle = "rgb(128,128,255)"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgb(60,60,255)"; g.lineWidth = 3;
    for (let i = -w; i < w * 2; i += 12) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
      g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke();
    }
  }, { srgb: false, repeat: [16, 1] });

  const pcbMap = canvasTex(THREE, 512, 512, (g, w, h) => {
    const r = mulberry32(21);
    g.fillStyle = "#1d5e36"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#3fae68"; g.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if (r() > 0.5) x += (r() - 0.5) * 160; else y += (r() - 0.5) * 160; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 3 ? "#111" : "#2b2b2b"; g.fillRect(r() * w, r() * h, 30 + r() * 70, 20 + r() * 50); }
    for (let i = 0; i < 160; i++) { g.fillStyle = "#d8c27a"; g.beginPath(); g.arc(r() * w, r() * h, 2.5, 0, Math.PI * 2); g.fill(); }
  });

  const lensText = canvasTex(THREE, 2048, 128, (g, w, h) => {
    g.fillStyle = "#0c0c0c"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e8e4dc"; g.font = "500 56px 'IBM Plex Mono', ui-monospace, monospace"; g.textBaseline = "middle";
    g.fillText("35 mm   1:1.8", 120, h / 2);
    g.fillStyle = "#D9532F"; g.fillText("•", 640, h / 2);
    g.fillStyle = "#e8e4dc"; g.fillText("Ø 58", 720, h / 2);
    g.fillText("MIKATI OPTICS", 1250, h / 2);
  });

  const scaleText = canvasTex(THREE, 2048, 96, (g, w, h) => {
    g.fillStyle = "#121212"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#cfcac2"; g.font = "500 40px 'IBM Plex Mono', monospace"; g.textBaseline = "middle";
    ["∞", "5", "2", "1", "0.7", "0.5", "0.3 m"].forEach((s, i) => g.fillText(s, 200 + i * 150, h / 2));
  });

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
    screen: new THREE.MeshPhysicalMaterial({ color: 0x07080c, roughness: 0.05, clearcoat: 1, metalness: 0.3 }),
    orange: new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.35, metalness: 0.1, emissive: ORANGE, emissiveIntensity: 0.25 }),
    lensText: new THREE.MeshStandardMaterial({ map: lensText, roughness: 0.5, metalness: 0.2 }),
    scaleText: new THREE.MeshStandardMaterial({ map: scaleText, roughness: 0.6 }),
  };

  // ---------- geometria ----------
  // Coordenadas: x = largura (grip à esquerda de quem olha de frente), y = altura, z = para frente (lente).
  const rig = new THREE.Group(); // gira o conjunto
  scene.add(rig);
  const parts = [];
  const rnd = mulberry32(1987);
  // offset explodido: posição [x,y,z], rotação [x,y,z] (rad), ordem de entrada
  function part(obj, off, rot, order) {
    rig.add(obj);
    parts.push({ obj, off: new THREE.Vector3(...off), rot: new THREE.Vector3(...rot), order, phase: rnd() * Math.PI * 2 });
    return obj;
  }
  const group = (...meshes) => { const g = new THREE.Group(); meshes.forEach((m) => g.add(m)); return g; };
  const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); return m; };
  const cyl = (rt, rb, h, seg = 96, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
  const X90 = [Math.PI / 2, 0, 0];

  const LX = 0.1, LY = -0.03; // centro óptico (a lente fica um pouco à direita, por causa do grip)
  const FRONT = 0.21;

  // Internos (aparecem na explosão; montados ficam dentro do corpo)
  part(group(mesh(new THREE.BoxGeometry(0.62, 0.46, 0.02), M.pcb), mesh(new THREE.BoxGeometry(0.1, 0.06, 0.03), M.gold, [0.2, -0.15, 0.02])), [-0.15, 0.95, -0.55], [0.5, 0.6, -0.4], 0).position.set(0, -0.02, -0.08);
  part(group(mesh(new THREE.BoxGeometry(0.3, 0.24, 0.03), M.dark), mesh(new THREE.BoxGeometry(0.22, 0.16, 0.012), M.sensor, [0, 0, 0.018])), [0.55, 0.55, 0.35], [-0.3, 0.8, 0.3], 1).position.set(LX, LY, 0.06);
  part(mesh(new RoundedBoxGeometry(0.14, 0.5, 0.26, 3, 0.02), M.dark), [-1.05, -0.55, 0.2], [0.2, -0.5, 0.9], 2).position.set(-0.48, -0.08, -0.02);
  {
    const shutter = group(mesh(new THREE.BoxGeometry(0.34, 0.3, 0.015), M.metal));
    for (let i = 0; i < 5; i++) shutter.add(mesh(new THREE.BoxGeometry(0.3, 0.045, 0.006), M.dark, [0, -0.11 + i * 0.055, 0.012]));
    part(shutter, [0.95, 0.05, 0.6], [0.1, -0.9, 0.2], 3).position.set(LX, LY, 0.11);
  }

  // Corpo
  part(mesh(new RoundedBoxGeometry(1.3, 0.78, 0.4, 6, 0.08), M.body), [0, -0.08, -0.25], [0.15, -0.35, 0.05], 4);
  part(mesh(new RoundedBoxGeometry(1.26, 0.1, 0.36, 4, 0.03), M.top), [0.0, 0.55, -0.3], [-0.2, 0.3, 0.1], 5).position.set(0, 0.36, 0);
  // Grip
  part(mesh(new RoundedBoxGeometry(0.3, 0.74, 0.3, 6, 0.12), M.body), [-0.95, 0.1, 0.45], [0.3, 0.6, -0.4], 6).position.set(-0.5, -0.02, 0.17);
  // Visor (corcova) — trapézio extrudado
  {
    const s = new THREE.Shape();
    s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.lineTo(0.16, 0.22); s.lineTo(-0.16, 0.22); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
    geo.translate(0, 0, -0.17);
    const hump = group(mesh(geo, M.top));
    // logotipo MIKATI na frente do visor (arquivo oficial)
    if (logoUrl) {
      const tex = await new THREE.TextureLoader().loadAsync(logoUrl);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const logo = mesh(new THREE.PlaneGeometry(0.26, 0.26 * (521 / 2048)), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), [0, 0.1, 0.188]);
      hump.add(logo);
    }
    // sapata (hot shoe)
    hump.add(mesh(new THREE.BoxGeometry(0.2, 0.018, 0.2), M.metal, [0, 0.235, 0]));
    hump.position.set(LX, 0.41, 0);
    part(hump, [0.1, 0.95, 0.15], [-0.4, 0.2, 0.25], 7);
  }
  // Dials + botão do obturador + ponto laranja
  {
    const dial = (r, h) => group(mesh(cyl(r, r, h), M.knurl), mesh(cyl(r * 0.8, r * 0.8, 0.004), M.dark, [0, h / 2 + 0.002, 0]));
    const d1 = dial(0.085, 0.06); d1.position.set(0.42, 0.44, 0.02); part(d1, [0.85, 0.75, 0.1], [0.8, 0.2, 0.6], 8);
    const d2 = dial(0.07, 0.05); d2.position.set(-0.3, 0.44, -0.04); part(d2, [-0.8, 0.85, -0.1], [-0.7, 0.4, 0.5], 9);
    const sb = group(mesh(cyl(0.055, 0.06, 0.03), M.metal), mesh(cyl(0.038, 0.038, 0.035), M.dark, [0, 0.01, 0]));
    sb.position.set(-0.5, 0.39, 0.2); sb.rotation.x = -0.25; part(sb, [-0.9, 1.0, 0.4], [1.1, 0.5, 0.3], 10);
    const dot = mesh(cyl(0.018, 0.018, 0.01, 32), M.orange, [0.52, 0.26, FRONT + 0.003], X90);
    part(dot, [1.1, 0.4, 0.8], [0, 0, 0], 11);
  }
  // Tela traseira
  part(group(mesh(new RoundedBoxGeometry(0.78, 0.5, 0.04, 3, 0.015), M.plastic), mesh(new THREE.PlaneGeometry(0.7, 0.42), M.screen, [0, 0, 0.021])), [0.15, -0.3, -1.1], [0.4, 3.4, 0.2], 12)
    .position.set(0.1, -0.02, -0.22);
  parts[parts.length - 1].obj.rotation.y = Math.PI;

  // ---------- lente (explode ao longo do eixo óptico, como um corte técnico) ----------
  const lensParts = [];
  function lensPart(obj, z, off, order) {
    obj.position.set(LX, LY, z);
    lensParts.push(part(obj, [off[0] * 0.9, off[1] + 0.25, off[2] * 0.55], [rnd() * 0.6 - 0.3, rnd() * 0.6 - 0.3, rnd() * 1.2], order));
  }
  // baioneta
  lensPart(group(mesh(new THREE.TorusGeometry(0.29, 0.014, 16, 96), M.metal), mesh(cyl(0.3, 0.3, 0.02, 96, true), M.metal, [0, 0, 0], X90)), FRONT + 0.012, [0.05, 0.0, 0.55], 13);
  // corpo traseiro da lente
  lensPart(mesh(cyl(0.285, 0.29, 0.12), M.plastic, [0, 0, 0], X90), FRONT + 0.08, [0.1, -0.1, 0.85], 14);
  // anel de zoom (borracha)
  lensPart(mesh(cyl(0.305, 0.305, 0.16), M.rubber, [0, 0, 0], X90), FRONT + 0.22, [0.3, -0.35, 1.15], 15);
  // escala de distância
  lensPart(mesh(cyl(0.292, 0.292, 0.05, 96, true), M.scaleText, [0, 0, 0], [Math.PI / 2, -0.9, 0]), FRONT + 0.325, [0.45, -0.1, 1.35], 16);
  // anel de foco (serrilhado)
  lensPart(mesh(cyl(0.3, 0.3, 0.08), M.knurl, [0, 0, 0], X90), FRONT + 0.39, [0.6, 0.3, 1.55], 17);
  // frente com inscrição
  lensPart(group(mesh(cyl(0.31, 0.3, 0.07), M.plastic, [0, 0, 0], X90), mesh(cyl(0.312, 0.312, 0.03, 96, true), M.lensText, [0, 0, 0.0], [Math.PI / 2, 1.2, 0])), FRONT + 0.465, [0.8, -0.05, 1.8], 18);
  // elementos de vidro internos (só aparecem explodidos)
  [0.16, 0.24, 0.32].forEach((z, i) => lensPart(mesh(new THREE.SphereGeometry(0.24, 48, 16, 0, Math.PI * 2, 0, 0.45), M.element, [0, 0, 0], [Math.PI / 2, 0, 0]), FRONT + z, [0.2 + i * 0.25, 0.55 - i * 0.2, 1.0 + i * 0.35], 19 + i));
  // vidro frontal + anel interno
  const front = group(
    mesh(new THREE.TorusGeometry(0.235, 0.025, 16, 96), M.dark),
    mesh(new THREE.SphereGeometry(0.235, 64, 24, 0, Math.PI * 2, 0, 0.55), M.glass, [0, 0, -0.06], [Math.PI / 2, 0, 0]),
    mesh(new THREE.CircleGeometry(0.2, 64), M.glass, [0, 0, -0.08])
  );
  lensPart(front, FRONT + 0.5, [1.0, 0.25, 2.1], 22);
  const glassZ = FRONT + 0.5 + 0.18; // topo da cúpula de vidro

  const maxOrder = Math.max(...parts.map((p) => p.order));
  // posição/rotação montadas = o que foi definido acima (registrado só agora, depois de todos os .position.set)
  for (const p of parts) p.obj.userData.base = { p: p.obj.position.clone(), r: p.obj.rotation.clone() };

  // ---------- render(t) ----------
  const tmpP = new THREE.Vector3();
  function render(t) {
    t = clamp(t, 0, DURATION);
    // montagem: cada peça entra em sequência entre 1.4 s e 5.0 s
    for (const p of parts) {
      const s = 1.4 + (p.order / maxOrder) * 2.2;
      const k = 1 - ease(prog(t, s, s + 1.4)); // 1 = explodida, 0 = montada
      const float = k * 0.035;
      const b = p.obj.userData.base;
      tmpP.copy(p.off).multiplyScalar(k);
      p.obj.position.set(
        b.p.x + tmpP.x + Math.sin(t * 0.9 + p.phase) * float,
        b.p.y + tmpP.y + Math.cos(t * 0.7 + p.phase) * float,
        b.p.z + tmpP.z
      );
      p.obj.rotation.set(b.r.x + p.rot.x * k, b.r.y + p.rot.y * k, b.r.z + p.rot.z * k);
    }
    // conjunto
    const ry = track([[0, -0.75], [1.4, -0.6], [5.0, -0.32], [6.6, 0.55], [8.0, 0.05], [10.0, 0.0]], t);
    const rx = track([[0, 0.28], [5.0, 0.12], [6.6, 0.05], [8.0, 0.0]], t);
    rig.rotation.set(rx, ry, 0);
    rig.position.y = track([[0, 0.05], [5, 0], [12, 0]], t);

    // câmera virtual: plano aberto -> detalhe -> mergulho
    const aspect = width / height;
    const wide = aspect < 1 ? 1.75 : 1; // retrato recua para caber a largura
    const pos = track([
      [0, [0.3, 0.4, 7.0 * wide]],
      [1.4, [0.25, 0.38, 6.4 * wide]],
      [5.0, [0.05, 0.25, 4.1 * wide]],
      [6.6, [0.35, 0.45, 3.0 * wide]],
      [8.0, [LX, 0.05, 2.6 * Math.min(wide, 1.3)]],
      [10.4, [LX, LY, 1.25]],
      [11.4, [LX, LY, glassZ + 0.12]],
      [12, [LX, LY, glassZ + 0.05]],
    ], t);
    const look = track([[0, [0.2, 0.25, 0]], [1.4, [0.15, 0.2, 0]], [5.0, [0.05, 0.05, 0]], [8.0, [LX, LY, 0]], [12, [LX, LY, 0]]], t);
    view.position.set(...pos);
    view.lookAt(...look);
    view.fov = track([[0, 28], [8, 28], [11.4, 34], [12, 40]], t);
    view.aspect = aspect;
    view.updateProjectionMatrix();

    // luz principal gira: o reflexo passeia pelo corpo
    const la = track([[0, -0.9], [12, 0.9]], t);
    key.position.set(Math.sin(la) * 5, 4, Math.cos(la) * 5);

    renderer.render(scene, view);
  }

  function setSize(w, h, pr) {
    width = w; height = h;
    if (pr) renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
  }

  // compila shaders antes do primeiro quadro
  if (renderer.compileAsync) await renderer.compileAsync(scene, view);
  render(0);
  return { render, setSize, renderer, DURATION, ACTS };
}
