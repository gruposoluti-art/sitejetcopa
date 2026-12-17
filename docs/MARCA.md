# Marca JETCOPA — referência para o site

Guia completo (cores, logos, componentes, artes): https://claude.ai/artifact/CwfQyAeyQucBCUPfXp2BTw

## Onde cada regra vive no código
| Regra do guia | Arquivo |
| --- | --- |
| Paleta e fontes (tokens) | `src/styles/global.css` (`@theme`) |
| Título-pôster (palavra 1 Archivo Black + palavra 2 Knewave, contorno brasa + noite, pincel laranja) | `src/components/PosterTitulo.astro` |
| Faixa de informações (preço, duração, embarque, + DRONE, CTA) | `src/components/FaixaInfo.astro` |
| Animação de rolagem (corrida, nascer do sol) | `src/components/HeroCorrida.astro`, `NascerDoSol.astro`, `src/scripts/corrida.ts` |
| Cenários (morros, lancha) e céu/mar WebGL | `src/components/cenas/`, `src/scripts/marGL.ts` |
| Serviços, durações, saídas, drone, preços, contato | `src/data/jetcopa.ts` |
| Logos (creme = padrão sobre fundos escuros/vermelhos; noite = fundos claros) | `src/assets/logos/` |
| Artes de referência | `src/assets/artes/` |

## Tokens
vermelho `#BF0102` · laranja `#E8601A` · laranja-sol `#F08A18` · amarelo `#F8B416` ·
creme `#FCF4DA` · brasa `#791C15` · areia `#F2DFAE` · noite `#1A0E0A` · noite-suave `#5E4A40` ·
turquesa `#0E5E5C` (só água/jets, até ~10%).

## Mudanças pedidas pelo cliente (dez/2026)
- **Rosa removido da paleta.** Contorno interno dos títulos passou a `brasa`, traço de pincel a `laranja`, selo de drone a `creme`.
- **Fundo escuro** (vermelho profundo quase preto, sem poluição visual) em gradiente que muda de seção para seção (`data-sc-drift` em cada seção) com o padrão de ondas inspirado no fundo do logo (`public/textures/ondas-jetcopa.svg`).
- Contato: WhatsApp (21) 96699-6109 (w.app/jetcopa) · CNPJ e CADASTUR 68.256.356/0001-24.
- Lanchas para 8, 15 e 25 pessoas, embarques Barra da Tijuca, Marina da Glória e Urca. Nascer do sol = serviço novo.

## Regras rápidas
- Céu sempre de pôr/nascer do sol; sem roxo, lilás ou azul-piscina.
- Texto creme/branco sobre vermelho, brasa, turquesa e noite; texto noite sobre amarelo, laranjas, rosa, creme e areia.
- Tom: amigo carioca chamando pra água — "Bora", "Acelera", "Aceitar missão". Máx. 3 emojis.
- Nada de logos, nomes, fontes ou frases de jogos de terceiros.
- Só ilustrar pessoas reais com autorização escrita; nada de depoimentos inventados.

## Dez/2026: conceito "um dia no mar do Rio" (substitui o fundo escuro anterior)
- **Cores da interface: vermelho `#BF0102` e branco.** Apoio: vermelho-escuro `#7D0001` e tinta `#1D0807` para texto. Laranja, amarelo e rosa saem da interface.
- O céu e o mar da home mudam com a hora (noite → nascer → dia → pôr do sol); essas cores são do cenário, não da marca.
- Linguagem de jogo (fase, missão, HUD, "Iniciar o dia") é própria da JETCOPA. Nada de logos, nomes, fontes ou frases de jogos de terceiros.

## Dez/2026: estilo pixel art (jogo antigo)
- O mundo da home é desenhado em pixel art por código (`src/scripts/pixelmundo.ts`): tela pequena ampliada sem suavização, paleta em degraus, céu e mar em faixas com pontilhado. Tudo original: orla do Rio, calçadão de ondas, quiosques, coqueiros, morros (Pão de Açúcar, Dois Irmãos, Pedra da Gávea, Corcovado).
- Fontes: Press Start 2P (títulos e botões) e VT323 (texto), ambas de licença livre. Interface vermelha e branca, bordas em degrau de 4px, botões de arcade, caixas de diálogo com texto digitado.
- Sprites do jetski e da lancha: imagens geradas convertidas em pixel (`src/assets/pixel/`). Pessoas, remadora e wakeboarder são desenhados em pixel, quadro a quadro.
- Referência de estilo: animações de pixel art de rua à noite. Não copiar cenas, lojas ou personagens de obras de terceiros.
