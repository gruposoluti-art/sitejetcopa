# sitejetcopa

Site institucional da **JETCOPA**. Projeto independente (não compartilha código nem histórico com `sitequerorio`).

## Stack
- [Astro](https://astro.build) — site estático, rápido e com bom SEO
- [Tailwind CSS v4](https://tailwindcss.com) — estilos (tokens da marca em `src/styles/global.css`)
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
  components/   Header, Footer e demais componentes
  layouts/      BaseLayout (head, SEO, estrutura)
  pages/        Rotas: / , /sobre , /contato
  styles/       global.css (Tailwind + cores/fontes da marca)
public/         Arquivos estáticos (logo, favicon, imagens)
```

## Pendências
- [ ] Cores, fontes e logo oficiais da JETCOPA
- [ ] Conteúdo institucional (sobre, serviços, contato)
- [ ] Domínio definitivo (`site` em `astro.config.mjs`)
- [ ] Hospedagem / deploy
