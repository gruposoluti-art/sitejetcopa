# sitejetcopa

Site institucional da **JETCOPA** — experiências de jetski e lancha no Rio de Janeiro (*The Rio Experience*).
Projeto independente (não compartilha código nem histórico com `sitequerorio`). Regras da marca: [`docs/MARCA.md`](docs/MARCA.md).

## Stack
- [Astro](https://astro.build) — site estático, rápido e com bom SEO
- [Tailwind CSS v4](https://tailwindcss.com) — estilos (tokens da marca em `src/styles/global.css`)
- Fontes da marca auto-hospedadas via Fontsource: Archivo Black, Knewave, Montserrat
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
  assets/       logos/ e artes/ (otimizadas no build pelo Astro)
  components/   Header, Footer, PosterTitulo, FaixaInfo
  data/         jetcopa.ts — serviços, preços, saídas, contato (edite aqui)
  layouts/      BaseLayout (head, SEO, Open Graph)
  pages/        / (home) e /reservas
  styles/       global.css (Tailwind + tokens da marca)
public/         favicon, ícones e imagem de compartilhamento (og-image.jpg)
docs/           MARCA.md — guia da marca aplicado ao site
```

## Pendências
- [ ] Preços de cada passeio e do drone (`preco` em `src/data/jetcopa.ts`)
- [ ] Duração e ponto de saída do nascer do sol, Wake Board e Tow-in
- [ ] Artes para Lancha, Wake Board e Tow-in (hoje usam pôster tipográfico)
- [ ] WhatsApp / sistema de reservas no site, se houver
- [ ] Hospedagem / deploy e apontamento do domínio jetcopa.com.br
