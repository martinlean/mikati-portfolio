# MIKATI PROD — portfólio

Site-portfólio da produtora audiovisual **MIKATI PROD** (Bernardo Micati — filmmaker, editor e diretor criativo).
Base do app pronta para receber a animação de abertura e o acervo real.

- Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, fontes Space Grotesk (títulos) e Inter (texto) via `next/font`.
- Conteúdo local tipado em `src/content/` (substituto editorial temporário do CMS; Sanity fica para depois).
- Requisitos e regras: `docs/PRD_Portfolio_MIKATI_v3.md` e `docs/LEIA-ME_MIKATI.md`. Logos oficiais em `public/brand/` (arquivos originais, nomes intactos).

## Como rodar

```bash
npm install
cp .env.example .env.local   # preencha só com dados reais
npm run dev                  # http://localhost:3000
npm run lint
npm run build && npm start
```

## Variáveis de ambiente

Todas públicas (`NEXT_PUBLIC_*`), lidas em `src/config/site.ts`. **Campo vazio = o botão/link não aparece.** Nada é inventado.

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública, sem barra final. Canonical, sitemap, Open Graph. Sem ela, o `robots.txt` bloqueia indexação. |
| `NEXT_PUBLIC_WHATSAPP` | DDI+DDD+número (ex.: `5521999999999`). Botão "Conversar no WhatsApp", com mensagem conforme a página de origem. |
| `NEXT_PUBLIC_EMAIL` | E-mail profissional. Botão "Enviar e-mail" e rodapé. |
| `NEXT_PUBLIC_INSTAGRAM` | `@usuario` ou URL completa. |
| `NEXT_PUBLIC_CITY` | Cidade/região de atendimento confirmada. |
| `NEXT_PUBLIC_MOSTRAR_REVISAO` | `false` esconde as marcas "proposta" (só depois que Bernardo aprovar os textos). |

## Estrutura

```
src/
  app/                 rotas: / · /projetos · /projetos/[slug] · /sobre · /contato · /privacidade · sitemap.ts · robots.ts
  components/          Header (menu mobile acessível), Footer, Logo, CameraIntro, ProjetosExplorer, ProjetoCard,
                       VideoPlayer, EstadoVazio, AInserir, Proposta, Secao, ContatoBotoes
  config/site.ts       nome, navegação e contatos (das variáveis de ambiente)
  content/
    types.ts           entidade Projeto
    taxonomia.ts       segmentos, formatos, funções, 6 filtros públicos e mapeamento segmento → filtro (PRD 5.1/5.2)
    projetos.ts        catálogo: os 13 itens de docs/projetos-rascunho.json importados como RASCUNHO
    filtros.ts         filtro puro (vai para o cliente sem levar o catálogo)
    index.ts           getPublishedProjects(), getFeaturedProjects(), getPublishedProjectBySlug()…
```

## Regras de conteúdo

- Nunca inventar clientes, números, depoimentos, funções ou bio. O que falta aparece como **`[a inserir]`** (componente `<AInserir>`).
- Frases sugeridas no PRD (ainda não aprovadas) vão dentro de `<Proposta>` e recebem a marca "proposta".
- Nome do cliente só aparece com `clientDisplayApproved: true`.
- Rascunho nunca aparece em card, página, sitemap ou bundle do cliente.

## Como publicar um projeto (rascunho → publicado)

Um projeto é público **somente** quando `estaPublicado()` (em `src/content/index.ts`) é verdadeiro:
`status === "publicado"` **e** `rightsApproved === true` **e** título **e** mídia (capa real ou vídeo com `videoProvider` + `videoId`).
Hoje todos os 13 itens são rascunhos, então `getPublishedProjects()` devolve lista vazia e `/projetos` mostra "Projetos em curadoria" — é o comportamento correto.

1. Escolha a produção específica dentro da fonte de trabalhos (P01…P13). Uma marca pode ter várias produções: crie um item por produção, cada um com `slug` único (ex.: `unifael-campanha-x`) e o mesmo `portfolioSourceId`.
2. Em `src/content/projetos.ts`, acrescente o projeto em `projetos` (ou sobrescreva o rascunho pelo `slug`) preenchendo só dados confirmados por Bernardo:
   - `title`, `slug`, `year`, `segments`, `formats`, `roles` (apenas funções confirmadas), `publicFilterGroup` (use `FILTRO_DO_SEGMENTO`; um case pode estar em mais de um filtro);
   - mídia: `coverImage` (`{ src, width, height }`, arquivo em `public/projetos/<slug>/`), `coverAlt`, `coverAspectRatio`; vídeo em `videoProvider` (`youtube` | `vimeo` | `mux` | `cloudflare-stream`) + `videoId` + `videoAspectRatio` (vídeos nunca no repositório);
   - `shortDescription`, `story`, `seoTitle`, `seoDescription`.
3. Confira direitos e autorização do cliente; só então marque `rightsApproved: true` (e `clientDisplayApproved: true` + `clientName` se o cliente autorizou aparecer).
4. Mude `status` para `"publicado"`. `featured: true` + `order` controlam a Home (meta de 6 destaques, ordem manual).
5. `npm run build`: a página `/projetos/<slug>` é gerada, entra no sitemap e nos filtros. Rascunho continua dando 404.

## Onde entra a animação

`src/components/CameraIntro.tsx` — o componente `<CameraIntro/>` é renderizado dentro da seção `#intro` da Home (`src/app/page.tsx`) e hoje devolve `null`.
O contrato está no comentário do arquivo: respeitar `prefers-reduced-motion`, não tocar áudio sozinho, carregar a biblioteca de motion só ali e não esconder o `h1` da seção.

## Acessibilidade e SEO

Link "Pular para o conteúdo", foco visível laranja, menu mobile com `aria-expanded`, Esc fecha e devolve o foco, filtros com `aria-pressed` e região `aria-live`,
`prefers-reduced-motion` corta transições, metadata por página, `sitemap.xml` e `robots.txt` gerados.
