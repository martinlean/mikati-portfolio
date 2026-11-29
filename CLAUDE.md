# MIKATI PROD — portfólio

Site-portfólio de Bernardo Micati (MIKATI PROD). PRD: `docs/PRD_Portfolio_MIKATI_v3.md`. Roteiro da Home: `docs/storyboard.md`.

## Mapa
- App Next.js 15 (App Router, Tailwind 4) em `src/`. Conteúdo tipado em `src/content/` (projetos em rascunho; só aparecem com `estaPublicado`).
- Home imersiva: `src/components/ExperienciaHome.tsx` (scroll → tempo da cena; HTML por cima).
- Cena 3D: `motion/lib/camera-scene.js` (Three.js, função pura do tempo). É a MESMA usada pelo HyperFrames (`motion/index.html`) para renderizar vídeo: `cd motion && npx hyperframes snapshot|render`.

## Regras
- pt-BR em tudo. Nunca inventar clientes, números, depoimentos, papéis ou mídia (PRD 6.7, 12). Texto ainda não aprovado vai em `<Proposta>`.
- Marca só pelos PNGs de `public/brand/` (sem redesenhar). Laranja `#D9532F` com texto grafite em botões.
- Tempos da animação mudam em um lugar só (`CHAPTERS`/`STOPS` em camera-scene.js).
- Nada com texto pode sair da área segura em nenhuma proporção (16:9, 9:16, celular): enquadramentos da cena passam por `fitDistance`/`viewAt` e o teste `npm run qa:area-segura` precisa passar. Vale também para vídeos gerados e montagem no Hypit.
- Antes de enviar: `npm run lint && npm run build` e conferir a Home no navegador (desktop 1440 e celular 390).
