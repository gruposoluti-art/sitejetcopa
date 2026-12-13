# sitejetcopa

Site institucional da **JETCOPA** — experiências de jetski e lancha no Rio de Janeiro (*The Rio Experience*).
Projeto independente (não compartilha código nem histórico com `sitequerorio`). Regras da marca: [`docs/MARCA.md`](docs/MARCA.md).

## Stack
- [Astro](https://astro.build) — site estático, rápido e com bom SEO
- [Tailwind CSS v4](https://tailwindcss.com) — estilos (tokens da marca em `src/styles/global.css`)
- Fontes da marca auto-hospedadas via Fontsource: Archivo Black, Knewave, Montserrat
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
```
src/
  assets/       logos/, artes/, recortes/ do mosaico e cenas/ (jetskis e galera sem fundo, recortados das artes)
  components/   HeroCorrida (jetski Copacabana > jetski Barra > lancha), NascerDoSol,
                cenas/ (Cena, Serra: morros em silhueta; Lancha: casco + galera recortada), PosterTitulo, FaixaInfo, Header, Footer
  data/         jetcopa.ts: serviços, capacidades, saídas, contato, CNPJ (edite aqui)
  scripts/      corrida.ts (coreografia da rolagem), marGL.ts (céu e mar em WebGL) e montar.ts (liga o motor)
  styles/       global.css (tokens) e site.css (seções)
public/         scrollcraft/ (motor), textures/ (ondas do logo, mar), ícones, og-image
scrollcraft/    BRIEF.md e registro de builds da skill
```

## Pendências
- [ ] Preços de cada passeio e do drone (`preco` em `src/data/jetcopa.ts`)
- [ ] Duração e ponto de saída do nascer do sol, Wake Board e Tow-in
- [x] Fotos e vídeo reais (`src/assets/fotos/`, `public/video/`); falta uma foto lateral de jetski acelerando para trocar a arte de Copacabana
- [ ] Artes para Wake Board, Tow-in e Drone (hoje usam pôster tipográfico)
- [ ] Hospedagem / deploy e apontamento do domínio jetcopa.com.br
