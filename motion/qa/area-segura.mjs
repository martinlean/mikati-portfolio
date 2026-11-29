// Teste de área segura: o painel com texto (tela traseira) nunca pode sair da área segura do quadro,
// em nenhuma proporção (16:9, 9:16 do Reels, celular, desktop). Roda sem navegador: `node motion/qa/area-segura.mjs`.
import * as THREE from "three";
import { SAFE, SCREEN, rigAt, viewAt } from "../lib/camera-scene.js";

const ASPECTOS = { "16:9": 16 / 9, "9:16": 9 / 16, "celular 390x700": 390 / 700, "desktop 1440x828": 1440 / 828 };
// intervalos em que a tela mostra texto e aparece de frente (menu do processo, playback, chamada final)
const INTERVALOS = [[14.15, 15.6], [15.7, 19.5], [30.5, 35.2]];
const PASSO = 1 / 24;

const rig = new THREE.Object3D();
const back = new THREE.Object3D();
back.position.set(0.12, -0.03, -0.22);
back.rotation.y = Math.PI;
rig.add(back);
const cantos = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * SCREEN.w) / 2, (b * SCREEN.h) / 2, 0.021));
const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
const v = new THREE.Vector3();

let falhas = 0;
for (const [nome, aspecto] of Object.entries(ASPECTOS)) {
  let pior = 0;
  for (const [a, b] of INTERVALOS) {
    for (let t = a; t <= b + 1e-9; t += PASSO) {
      const r = rigAt(t);
      rig.rotation.set(r.rx, r.ry, 0);
      rig.position.y = r.y;
      rig.updateMatrixWorld(true);
      const vw = viewAt(t, aspecto);
      cam.position.set(...vw.pos);
      cam.lookAt(...vw.look);
      cam.fov = vw.fov;
      cam.aspect = aspecto;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld(true);
      for (const c of cantos) {
        v.copy(c).applyMatrix4(back.matrixWorld).project(cam);
        const ux = Math.abs(v.x) / SAFE.w, uy = Math.abs(v.y) / SAFE.h; // >1 = fora da área segura
        const u = Math.max(ux, uy);
        if (u > pior) pior = u;
        if (u > 1.0005 || v.z > 1) {
          falhas++;
          if (falhas <= 12) console.log(`FALHA ${nome} t=${t.toFixed(2)}s canto fora da área segura (${(u * 100).toFixed(0)}%)`);
        }
      }
    }
  }
  console.log(`${nome}: ocupação máxima da área segura = ${(pior * 100).toFixed(0)}%`);
}
if (falhas) {
  console.error(`\n${falhas} quadro(s) com texto fora da área segura.`);
  process.exit(1);
}
console.log("\nOK: a tela com texto fica inteira na área segura em todas as proporções.");
