# sitejetcopa

Site institucional da **JETCOPA** — experiências de jetski e lancha no Rio de Janeiro (*The Rio Experience*).
Projeto independente (não compartilha código nem histórico com `sitequerorio`). Regras da marca: [`docs/MARCA.md`](docs/MARCA.md).

## Stack
- [Astro](https://astro.build) — site estático, rápido e com bom SEO
- [Tailwind CSS v4](https://tailwindcss.com) — estilos (tokens da marca em `src/styles/global.css`)
- Fontes auto-hospedadas via Fontsource: Press Start 2P e VT323
- Rolagem: motor [scroll-craft](https://github.com/nateherkai/scroll-craft) (skill em `.claude/skills/scroll-craft`, motor copiado sem alterações em `public/scrollcraft/` e `src/scrollcraft/`). Brief da build em `scrollcraft/builds/jetcopa/BRIEF.md`.
- `@astrojs/sitemap` — sitemap automático

## Comandos
| Comando           | Ação                                         |
|-------------------|----------------------------------------------|
| `npm install`     | Instala as dependências                      |
| `npm run dev`     | Servidor local em `http://localhost:4321`    |
| `npm run build`   | Gera o site final em `dist/`                 |
| `npm run preview` | Visualiza o build localmente                 |

## Estrutura
O site é um dia no mar do Rio jogado como um jogo de pixel art antigo: rolar a home faz o sol andar e cada passeio é uma fase.
Fase 1 Stand Up Paddle (madrugada, o sol nasce) · Fase 2 Jetski (manhã) · Fase 3 Tow-in e Wake Board (dia) · Fase 4 Lancha privada (pôr do sol).
```
src/
  assets/       logos/, artes/, fotos/ (reais), cenas/ (jetskis e galera sem fundo)
  assets/pixel/ sprites em pixel do jetski e da lancha
  components/   Header, Footer, IconeWhats
  data/         jetcopa.ts: as 4 fases, como funciona, valores, por que fazer, contato, CNPJ (edite aqui)
  pages/        index.astro (a jornada) e servicos/[slug].astro (uma página por fase)
  scripts/      jornada.ts (rolagem → hora do dia, luz, HUD, cartões), pixelmundo.ts (o mundo em pixel art), montar.ts
  styles/       global.css (tokens vermelho e branco, botões) e site.css (páginas)
```
Valores: deixe `preco` vazio em `jetcopa.ts` e o site mostra "Sob consulta".

## Pendências
- [ ] Preços de cada passeio e do drone (`preco` em `src/data/jetcopa.ts`)
- [ ] Duração e ponto de saída do nascer do sol, Wake Board e Tow-in
- [x] Fotos e vídeo reais (`src/assets/fotos/`, `public/video/`); falta uma foto lateral de jetski acelerando para trocar a arte de Copacabana
- [ ] Artes para Wake Board, Tow-in e Drone (hoje usam pôster tipográfico)
- [ ] Hospedagem / deploy e apontamento do domínio jetcopa.com.br
