# Hypit — montagem local dos takes (smoke)

Prova de 29/11/2026: o Hypit 0.3.5 monta e renderiza tudo na máquina, sem HypiHub, sem login e sem provedor pago.
`hypit plan` lista só pedidos locais ("local, no Provider charge"): inspeção/normalização (ffmpeg), rasterização HTML (Chrome headless) e mux.

Resultado: `out/smoke.mp4`, 1920x1080, 24 fps, 228 quadros, 9,500 s (h264 + faixa AAC muda).
Quadros de conferência: `out/frame-inicio.png` (0,5 s, com título), `out/frame-emenda.png` (quadro 106, meio da dissolução), `out/frame-emenda-tira.png` (quadros 103–110), `out/frame-fim.png`.

## Comandos que funcionaram

```bash
export PATH="/opt/node22/bin:$PATH"
export NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt   # só para o download do Chrome
cd /home/user/mikati-portfolio/video

hypit runtime use hypit.runtime.json        # grava .hypit/runtime (uma vez)
hypit check smoke.svrun
hypit plan smoke.svrun                      # conferir: nenhum Need pago
hypit programs prepare --endpoint html.local --endpoint media.local   # baixa o Chrome do renderizador (uma vez por máquina)
hypit build smoke.svrun --title smoke --follow                        # cerca de 2 min 15 s
hypit get <build-id> --output final.video --to out/smoke.mp4
ffprobe -v error -show_entries format=duration:stream=width,height,nb_frames -of compact out/smoke.mp4
```

Build desta prova: `bld_20261129T005840354Z_4A9996571D` (os resultados ficam em `.hypit/results`).

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `package.json` | Marca a pasta como projeto Hypit (`"hypit": { "project": true }`). Sem ele, todo comando falha com "No Hypit project was found". |
| `hypit.runtime.json` | Runtime Profile só local: `media.local` (`@hypit/media-local`, ffmpeg/ffprobe do PATH) e `html.local` (`@hypit/provider-html-local`, Chrome headless gerenciado). `credentials: {}`, sem bindings. Dados de execução em `.hypit/execution`. |
| `smoke.svml` | Fonte (composição). |
| `smoke.svs` | Receitas: fundo do Film e tamanho/peso do título. |
| `smoke.svrun` | Run: aponta a fonte e pede `final.video`. |
| `assets/fonts/Inter-SemiBold.otf` | Fonte do título copiada do sistema (`/usr/share/fonts/opentype/inter`), para o projeto não depender do npm. |

## Estrutura da fonte (`smoke.svml`)

1. `asset:Video` para cada take, depois `mediaop:Normalize` com relógio de 24 fps (o mesmo dos takes), `audio="none"`.
2. `time:Timeline` com a duração derivada dos próprios takes: janela `take01` (do início, com a duração do take01), janela `take02` (do fim do take01, com a duração do take02) e `end="take02.end"`. Mais as janelas `take02-in` (de `take01.end-3f` até o fim) e `title` (0 a 2 s).
3. `visual:Track` com dois `visual:Clip` em `fit="cover"`, ocupando a tela toda:
   - take01 em z=10 na janela `take01`;
   - take02 em z=20 na janela `take02-in`, com o Motion `dissolve-in` (opacidade 0 → 1 em 3 quadros) e dois `visual:Map`: segura o quadro 0 do take02 durante os 3 quadros da dissolução (`rate="0"`) e depois toca em velocidade normal a partir do quadro 0.
   Assim, a dissolução não encurta o vídeo: o total continua 4,5 + 5 = 9,5 s.
4. Título: `asset:Font` + `typo:Style` (branco, sombra) + `typo:Flow` com `copy:Value` "MIKATI · teste", no terço inferior, z=40, janela `title`.
5. `film:Film` 1920x1080 com as duas faixas e `html:Video id="final"`.

## Trocar os takes

- Coloque os novos arquivos em `assets/` e troque o `src` dos `asset:Video` (`take01`, `take02`). Duração e emenda se recalculam sozinhas, porque a timeline usa a duração real dos takes.
- Se os takes não forem 24 fps, mude `frame-rate` do `time:Clock` para o fps deles (ou deixe 24 e o Normalize converte).
- Para mais takes: repita o par `asset:Video` + `mediaop:Normalize`, encadeie janelas (`takeN` começando em `take(N-1).end`, mais `takeN-in` começando em `take(N-1).end-3f`), um Clip por take com z crescente, e mude `end` para o último take.
- Comprimento da dissolução: o `3f` aparece em três lugares (janela `-in`, Pose do Motion e os dois `visual:Map`). Mude os três juntos.
- Depois de trocar: `hypit check` → `hypit plan` (conferir que nada é pago) → `hypit build ... --follow` → `hypit get`.

## Armadilhas

- **Falta de `package.json` de projeto**: `hypit runtime use/paths/check` recusam a pasta. Precisa de `"hypit": { "project": true }`.
- **Chrome do renderizador**: o Chromium do Playwright (`/opt/pw-browsers`) não é usado. O primeiro `plan` acusa `MANAGED_PROGRAM_DOWN: html.local ... chrome-headless-shell ... ENOENT`. Resolve com `hypit programs prepare --endpoint html.local`, que baixa o Chrome Headless Shell 152.0.7928.2 de storage.googleapis.com pelo proxy para `/root/.cache/hypit/html-rasterizer/`. O `build` não instala nada sozinho. Alternativa sem download: `"chromePath"` na config do `html.local` (não foi testada aqui).
- **Fps**: os takes são 24 fps. Com relógio de 30 fps, o Normalize reamostraria; com 24, a emenda fica nos quadros 105–107 (o take01 termina no 108). Ao extrair quadros com o ffmpeg, conte em 24 fps.
- **Dissolução sem encurtar**: sobrepor os takes de verdade exigiria quadros a mais; segurar o quadro 0 do take02 por 3 quadros mantém 9,5 s. Isso funciona bem porque a emenda é contínua. Com takes sem continuidade, o mais limpo é aceitar 9,5 s − 3 quadros ou pedir takes com folga.
- **Áudio**: o `html:Video` sempre faz o mux de uma faixa AAC; com `audio="none"` ela sai muda. Para música/locução, use `audio:Track` + `audio:Clip`.
- **Qualidade de encode**: a saída tem cerca de 2,3 Mbit/s. O README do `@hypit/provider-html-local` 0.3.5 não expõe CRF/bitrate. Para o vídeo final do portfólio, avalie a nitidez no quadro e, se precisar, recodifique a partir de quadros (`hypit` não tem opção para isso hoje).
- **Render é lento** (Chrome rasteriza cada quadro): cerca de 2 min para 228 quadros com `workers: 2`. Para cortes longos, suba `workers` em `html.local`.
