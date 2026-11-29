# Roteiro da Home (v2)

A Home é um plano-sequência guiado pelo scroll. Versão visual completa: `docs/storyboard.html`.

| Cap. | Tempo da cena | Rolagem | O que acontece | Texto (PRD) |
|---|---|---|---|---|
| 00 Abertura | 0–1,5 s | 100% | câmera explodida | h1 + CTAs (6.2) |
| 01 Montagem | 1,5–4,5 s | 130% | peças encaixam | quem é o Bernardo (6.4) |
| 02 Giro | 4,5–5,7 s | 60% | giro rápido até o perfil | — |
| 03 Anatomia | 5,7–15,7 s | 520% | 5 macros de lado: lente, dial de comando, dial de modos, cartão, tela | direção · serviços (6.6) · segmentos (5.2) · IA (6.5) · processo (9) |
| 04 Playback | 15,7–19,7 s | 200% | trabalhos na tela traseira | trabalhos selecionados |
| 05 Desmontagem | 19,7–22,2 s | 110% | peças saem, vidros em fila no eixo | "Agora, olhe pela lente." |
| 06 Mergulho | 22,2–24,2 s | 110% | entra pela lente, diafragma abre | — |
| 07 Trabalhos | 24,2–30,2 s | 130% por card | túnel com os cards (links reais) | cards (7.2) |
| 08 Saída | 30,2–33,2 s | 140% | luz do sensor, sai pela traseira | — |
| 09 Contato | 33,2–35,2 s | 120% | câmera de costas, tela "Vamos criar algo?" | CTA + canais (6.8) |

Paleta (cartaz de estúdio): fundo cinza de estúdio em gradiente radial (#CFCCC7 no centro → #B4B1AC → #8E8B86 nas bordas), grafite #141414 no texto, branco quente #ECE9E2 na palavra cheia, laranja da marca #D9532F só como acento (ponto, anel, botão, numeração). Dentro da lente (mergulho, trabalhos, saída) o fundo continua grafite. Abertura em camadas: "IMAGENS" cheia atrás da câmera, "COM INTENÇÃO." vazada na frente (h1 real em sr-only); nome "Bernardo Micati" em Instrument Serif; legendas técnicas em mono. HUD e contorno da frente em creme com `mix-blend-difference` (grafite no cinza, creme no corpo preto). Sombra de contato suave sob a câmera nos capítulos de estúdio (`camera-scene.js`).
Fonte única dos tempos: `motion/lib/camera-scene.js` (`CHAPTERS`, `STOPS`, `overlays`). Pesos de rolagem: `PESO` em `src/components/ExperienciaHome.tsx`.
Sem projetos publicados, playback e túnel mostram os 5 grupos de filtro "Em curadoria" (levam a `/projetos?categoria=…`).
