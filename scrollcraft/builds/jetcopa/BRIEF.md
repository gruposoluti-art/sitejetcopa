> **Dez/2026: brief substituído.** Conceito atual: a home é um dia de jogo. A rolagem é o relógio: 04:48 → 18:45.
> Fase 1 SUP ao nascer do sol, fase 2 jetski de manhã, fase 3 tow-in/wake com câmera de drone, fase 4 lancha no pôr do sol.
> Movimento assinatura mantido: a velocidade da rolagem é o acelerador (espuma no casco). Cada fase tem página própria (`/servicos/<slug>/`).
> O texto abaixo é o brief anterior, guardado como histórico.

# BRIEF · JETCOPA

Respostas do cliente onde dadas (mensagem de 13/12/2026); o resto são **decisões autorais** sob a direção dada
(referência visual + guia de marca), marcadas como tal. Não houve entrevista separada.

## 1. Vibe e referências
- Cliente: guia "pôster de jogo de mundo aberto ambientado no Rio", contorno forte, céu de pôr do sol, títulos gigantes.
  Referência de estrutura: landing de jogo (hero com personagem, grade de imagens, "storyline", painéis em trapézio, caixa de CTA, rodapé).
- Restrição de marca (guia §8): nenhum logo, nome, personagem, fonte ou arte de jogos de terceiros. Da referência só vem a ordem das seções.

## 2. Jornada (palavras do cliente)
1. "primeiro um jetski com uma pessoa acelerando (a espuma do mar deve aparecer no casco do jetski) e as informações do jetski em Copacabana com as durações 10 min, 30 min e 1H aparecendo atrás junto com o cenário do Pão de Açúcar"
2. "depois este sai e aparece outro jetski acelerando com o cenário da Pedra da Gávea atrás e as mesmas informações porém no ponto da Barra da Tijuca"
3. "depois esse jetski sai e entra uma lancha com pessoas dançando e as informações de lanchas para até 8, 15 e 25 pessoas com embarques na Barra da Tijuca, Marina da Glória e Urca"
4. "ao rolar entre no serviço de nascer do sol em Copacabana dando destaque a serviço novo"
5. Autoral: galeria "Reconhece esse Rio?", história da JETCOPA, painéis de missões, caixa de reserva, rodapé com CNPJ e CADASTUR.

## 3. Curva de energia (autoral)
Alta (jetski) → alta com troca de cenário (Barra) → festa, mais lenta (lancha) → silêncio pré-amanhecer que explode em luz (nascer do sol, pico) → calmo e informativo (galeria, história) → firme (missões) → resolução (reservar).

## 4. Curva de sentimento e pico (autoral)
| Ato | Sentimento | O que causa na tela |
|---|---|---|
| Corrida · Copacabana | adrenalina | jetski entra acelerando, espuma no casco, Pão de Açúcar ao fundo, durações gigantes atrás |
| Corrida · Barra | surpresa | o rastro do jetski "abre" o cenário novo da Pedra da Gávea |
| Lancha | festa, pertencimento | lancha entra devagar, galera dançando, capacidades gigantes |
| Nascer do sol (PICO) | encanto | tela escura; o sol nasce sob o dedo, o céu acende e o selo NOVO carimba |
| Galeria | reconhecimento | o Rio da marca em ilustrações |
| História | confiança | quem é a JETCOPA, horários, saídas |
| Missões | escolha | painéis em trapézio por serviço |
| Reservar | decisão | caixa final com WhatsApp |

**Pico:** "Você rola e o sol nasce em Copacabana na sua frente." (ato Nascer do sol; maior variação visual, antecedido pela lancha mais lenta).

**Frase:** "É o site onde você acelera o jetski com o próprio dedo e vê o sol nascer em Copacabana."

## 5. Algo que nenhum site faz → movimento-assinatura (autoral)
**Acelerador no dedo:** a velocidade da rolagem é o acelerador. Rolar rápido inclina o bico do jetski, aumenta o spray de espuma no casco e as linhas de velocidade; parado, ele só balança na água.

## 6. Faixa estética
Maximalista/retrô-pôster (guia de marca). Gradiente amarelo→laranja na palavra 2 dos títulos é regra de marca e prevalece sobre a regra geral da skill contra texto em degradê.

## 7. Mundo único ou cenas?
Cenas distintas, ligadas por um palco fixo no início (as três cenas da corrida trocam por "wipe" que segue o veículo).

## 8. Assets
- Cliente: "use as imagens já feitas e as imagens reais". Disponíveis: 4 artes do guia + logos. **Imagens reais (fotos/vídeos da frota) não foram recebidas.**
- Sem KIE_AI_API_KEY: cenas da corrida e do nascer do sol ilustradas em vetor no estilo da marca (marca é genuinamente ilustrada, permitido por worlds.md).
- Cores (pedido do cliente): rosa removido; fundo vermelho em gradiente que muda de seção para seção; padrão de ondas inspirado no fundo do logo.
- Contato: WhatsApp (21) 96699-6109 · w.app/jetcopa · CNPJ 68.256.356/0001-24 · CADASTUR 68.256.356/0001-24.

## Silêncio autoral
Início do ato Nascer do sol (~15% do ato): tela escura quase parada antes do sol subir. Não é rolagem morta.

## Revisão 2 (13/12/2026, pedido do cliente)
- Cliente: "O fundo deve ser escuro para que não tenha poluição visual. Os desenhos devem ser realistas." e "Não quero que seja igual ao GTA mas que seja parecido."
- Fundo: vermelho profundo quase preto (#140405 → #3f0a08), ainda mudando de seção para seção; ondas do logo a 28% de opacidade.
- Corrida e nascer do sol: céu e mar renderizados em tempo real (WebGL, `src/scripts/marGL.ts`): nuvens, sol, caminho de luz e brilho na água.
  Morros (Pão de Açúcar, Pedra da Gávea, Corcovado) em silhueta de entardecer com névoa, contorno de luz e luzes da orla (`cenas/Serra.astro`).
- Veículos: recortes das artes da JETCOPA (jetski verde da capa; o da Barra é o mesmo modelo em vermelho, espelhado, vindo da direita).
  Galera da lancha = recorte da arte "The Rio Experience", dançando no cockpit de uma lancha de cabine desenhada em camadas.
- Espuma no casco: manchas macias ao longo da linha d'água, proa abrindo a água, jato da popa e rastro que fica no mar; tudo engrossa com o acelerador (velocidade da rolagem).
- Ainda sem fotos/vídeos reais da frota. Quando chegarem, entram no lugar dos recortes (`src/assets/cenas/`).

## Revisão 3 (13/12/2026): fotos e vídeo reais
- Cliente enviou 6 fotos e 1 vídeo (`src/assets/fotos/`, `public/video/nascer-pov.mp4`).
- Jetski da Barra = foto real do casal (Joatinga/Pedra da Gávea) recortada; galera da lancha = foto real no flybridge, recortada.
- Nascer do sol: o cartão passou a ser o vídeo real (ponto de vista do piloto ao amanhecer).
- Galeria, história e missões (lancha, drone) usam as fotos reais. Jetski de Copacabana segue sendo a arte (não há foto lateral acelerando).
- Prévia separada: `ARTEFATO=1 npx astro build` gera páginas como arquivos (reservas.html) para hospedar fora do GitHub Pages.
