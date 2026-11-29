# Piloto do vídeo com a câmera real (29/11/2026)

Equipamento: Sony FX30 + Tamron 70-180 mm F/2.8 Di III VXD. Referências: fotos de catálogo (Abt e site da Tamron), na Athenus Suite como `arq_34bdde5a` (frente), `arq_ee2d44a5` (lateral), `arq_cdd2989d` (topo), `arq_97641ea5` (Tamron), `arq_633ec22f` (Tamron montada).

## O que foi gerado (projeto `mikati-portfolio`, 15.720 tk)

| Peça | Modelo | Asset | Resultado |
|---|---|---|---|
| Foto-chave montada (K2) | GPT Image 2.5 Sunburst, compor 2K | `img_62b704dd` → aberta `img_65fbfa6e` | FX30 fiel (corpo, botões, "Cinema Line FX30"), Tamron com para-sol. Escolhida. |
| Foto-chave montada (alternativa) | Seedream 4.5 | `img_d9af9010` | Inventou visor e deixou a baioneta à mostra. Descartada. |
| Foto-chave explodida (K1) | GPT Image 2.5 Sunburst, editar a partir do K2 | `img_e4d0f534` | Mesma luz, fundo e escala; peças no eixo óptico. |
| Take K1 → K2, 8 s, 1080p | Veo 3.1 Quality (1º e último quadro) | `vid_18ea176e` | Para-sol solta de novo no meio; câmera pula de ângulo no fim. Reprovado. |
| Take K1 → K2, 8 s, 1080p | Seedance 2.0 (1º e último quadro) | `vid_1e5b29bb` | Encaixe contínuo, sem deformar; último quadro bate com o K2 (PSNR 27,7 dB). Aprovado. |

Nano Banana (Google) está sem cota no AI Studio: os pedidos falharam e foram estornados.

## Regras para todos os takes

1. A animação 3D (`motion/`) é o storyboard: ângulo, escala e tempo de cada take saem dela.
2. Fotos-chave sempre no GPT Image 2.5 Sunburst, editando a anterior (mesma câmera, luz e fundo).
3. Takes no Seedance 2.0, modo 1º e último quadro, 1080p, sem áudio, câmera travada salvo quando o roteiro pede movimento.
4. Emenda sem pulo: o 1º quadro do take seguinte é o **último quadro real** do take anterior (extraído do MP4), não a foto-chave.
5. Conferência antes de aceitar um take: tira de quadros, PSNR do fim contra a foto-chave ≥ 26 dB, nenhuma peça que some/aparece/deforma.
6. Montagem no Hypit (`video/piloto-*.svml` como modelo); textos sempre dentro da área segura e com quebra de linha explícita (o Hypit quebrou "INTENÇÃO" no meio quando a linha não cabia).
7. Vertical (9:16): o take 16:9 entra numa faixa central sobre degradê da mesma cor das bordas; quando o capítulo pedir, gerar o take já em 9:16.
