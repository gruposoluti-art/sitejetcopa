// Dados da JETCOPA. Edite aqui: a home (as fases do sol) e as páginas de serviço leem tudo deste arquivo.
// VALORES: `valores[].preco` (ex.: 'R$ 250'); vazio mostra "Sob consulta". `aPartir` é o preço do cartão da home.
import jetski10 from '../assets/artes/jetski-10-minutos.png';
import nascerArte from '../assets/artes/nascer-do-sol-copacabana.png';
import capa from '../assets/artes/capa-the-rio-experience.png';
import lanchaReal from '../assets/fotos/lancha-galera-real.jpg';
import jetPraia from '../assets/fotos/jetski-copacabana-praia.jpg';
import casalJoatinga from '../assets/fotos/jetski-casal-joatinga.jpg';
import droneCurva from '../assets/fotos/drone-jetskis-curva.jpg';
import droneRastro from '../assets/fotos/drone-jetskis-rastro.jpg';
import povLancha from '../assets/fotos/jetski-pov-lancha.jpg';
import supNascer from '../assets/fotos/sup-nascer-real.jpg';
import towOnda from '../assets/fotos/towin-onda-drone.jpg';
import towPerto from '../assets/fotos/towin-onda-perto.jpg';
import type { ImageMetadata } from 'astro';

export const contato = {
  site: 'jetcopa.com.br',
  instagram: 'jetcopa',
  instagramUrl: 'https://www.instagram.com/jetcopa/',
  whatsapp: '(21) 96699-6109',
  whatsappUrl: 'https://w.app/jetcopa',
  cnpj: '68.256.356/0001-24',
  cadastur: '68.256.356/0001-24',
  ctaLabel: 'Reservar no WhatsApp',
};

export const fotos = { lanchaReal, jetPraia, casalJoatinga, droneCurva, droneRastro, povLancha, supNascer, jetski10, nascerArte, capa };

export interface Valor { item: string; detalhe?: string; preco?: string }
export interface Servico {
  slug: string;
  fase: number;
  nome: string;
  nomeCurto: string;
  periodo: string;        // fase do sol
  hora: string;           // relógio do HUD
  missao: string;         // frase de missão do jogo
  resumo: string;
  local: string[];
  horario: string;        // quando dá para fazer
  aPartir?: string;       // preço de entrada mostrado no cartão da home
  promo?: string;         // promoção em destaque no cartão e no briefing
  duracoes: string[];
  capacidades?: string[];
  comoFunciona: { titulo: string; texto: string }[];
  porque: string[];
  valores: Valor[];
  aConfirmar?: string;    // o que ainda depende da JETCOPA confirmar
  foto: ImageMetadata;
  fotoAlt: string;
  foco?: string;
  galeria: { src: ImageMetadata; alt: string }[];
}

export const servicos: Servico[] = [
  {
    slug: 'stand-up-paddle', fase: 1, nome: 'Stand Up Paddle ao nascer do sol', nomeCurto: 'Stand Up Paddle',
    periodo: 'Madrugada · nascer do sol', hora: '05:10',
    missao: 'Reme no escuro e veja o sol nascer em Copacabana.',
    resumo: 'Você entra no mar ainda de noite, de pé na prancha, e assiste ao sol subir no horizonte de Copacabana com o mar calmo.',
    local: ['Copacabana'], duracoes: [],
    horario: 'O Nascer do Sol sai antes do amanhecer, no horário do sol de cada dia. O stand up também pode ser feito em qualquer horário das 10h às 17h.',
    aPartir: 'R$ 130',
    promo: 'Promoção: R$ 200 por pessoa com drone',
    comoFunciona: [
      { titulo: 'Reserva', texto: 'Chame no WhatsApp com a data e quantas pessoas. Para o Nascer do Sol, a gente confirma o horário de encontro pelo horário do sol do dia. Fora dele, escolha qualquer horário das 10h às 17h.' },
      { titulo: 'Encontro na areia', texto: 'Você chega na areia de Copacabana, recebe a prancha, o remo e as orientações de segurança.' },
      { titulo: 'Primeiras remadas', texto: 'Começa ajoelhado na prancha e fica de pé quando se sentir firme. Não precisa ter experiência.' },
      { titulo: 'O sol nasce', texto: 'Já no mar, você vê o céu mudar de cor e o sol aparecer no horizonte. Com o drone, o amanhecer fica gravado do alto.' },
    ],
    porque: [
      'É o momento mais calmo do mar e da cidade: pouca gente, pouco vento, água lisa.',
      'Ver o sol nascer de dentro do mar é uma lembrança que ninguém esquece.',
      'Serve para quem nunca remou: o mar da manhã é o melhor professor.',
      'Começa o dia antes de todo mundo e ainda sobra o dia inteiro pela frente.',
    ],
    valores: [
      { item: 'Nascer do Sol', detalhe: 'por pessoa', preco: 'R$ 130' },
      { item: 'Nascer do Sol com drone', detalhe: 'por pessoa · promoção', preco: 'R$ 200' },
    ],
    foto: supNascer, fotoAlt: 'Remadora sentada na prancha de stand up paddle com o céu vermelho do amanhecer sobre o mar', foco: '55% 40%',
    galeria: [],
  },
  {
    slug: 'jetski', fase: 2, nome: 'Jetski', nomeCurto: 'Jetski',
    periodo: 'Manhã', hora: '09:30',
    missao: 'Acelere pela orla com o Rio inteiro de cenário.',
    resumo: 'Mar aberto e a orla passando do lado. Você pilota o jetski em Copacabana ou na Barra da Tijuca, por 10 minutos, 30 minutos ou 1 hora. No jogo ele aparece de manhã, mas você escolhe o horário.',
    local: ['Barra da Tijuca', 'Copacabana'], duracoes: ['10 min', '30 min', '1 hora'],
    horario: 'Todos os dias, em qualquer horário das 10h às 17h.',
    aPartir: 'R$ 250',
    comoFunciona: [
      { titulo: 'Escolha o tempo e o horário', texto: '10 minutos para provar, 30 minutos para curtir ou 1 hora para explorar, em qualquer horário das 10h às 17h. Saída em Copacabana ou na Barra da Tijuca.' },
      { titulo: 'Colete e orientação', texto: 'Antes de sair você veste o colete e recebe as instruções de pilotagem e as regras da área.' },
      { titulo: 'Acelera', texto: 'Você pilota pelo mar com a orla de cenário: Pão de Açúcar em Copacabana, Pedra da Gávea na Barra.' },
      { titulo: 'Volta com o vídeo', texto: 'Com o drone, você leva para casa as imagens do alto do seu passeio.' },
    ],
    porque: [
      'É a forma mais rápida de sentir a adrenalina do mar do Rio.',
      'Ver Copacabana, o Pão de Açúcar ou a Pedra da Gávea de dentro do mar muda a viagem.',
      'Tem tempo para todo perfil: de 10 minutos a 1 hora.',
      'Dá para ir em dupla e dividir a pilotagem.',
    ],
    valores: [
      { item: 'Jetski 10 minutos', preco: 'R$ 250' }, { item: 'Jetski 30 minutos', preco: 'R$ 400' }, { item: 'Jetski 1 hora', preco: 'R$ 700' },
      { item: '+ Filmagem com drone', detalhe: 'imagens aéreas do seu passeio', preco: '+ R$ 100' },
    ],
    foto: casalJoatinga, fotoAlt: 'Casal num jetski azul da JETCOPA com a Joatinga e a Pedra da Gávea ao fundo', foco: '60% 55%',
    galeria: [
      { src: casalJoatinga, alt: 'Casal num jetski com a Pedra da Gávea ao fundo' },
      { src: jetPraia, alt: 'Jetski verde na areia de Copacabana com o Pão de Açúcar ao fundo' },
      { src: droneCurva, alt: 'Dois jetskis vistos do drone fazendo curva' },
    ],
  },
  {
    slug: 'tow-in-wake-board', fase: 3, nome: 'Tow-in e Wake Board', nomeCurto: 'Tow-in e Wake',
    periodo: 'Dia · sol a pino', hora: '13:00',
    missao: 'Prancha nos pés, cabo na mão e o mar passando rápido.',
    resumo: 'A fase mais intensa do dia. O jetski puxa você na prancha: no Wake Board você desliza na água lisa; no Tow-in, o jetski leva você até a onda. Sessões de 1 hora na Barra da Tijuca.',
    local: ['Barra da Tijuca'], duracoes: ['1 hora'],
    horario: 'Todos os dias, em qualquer horário das 10h às 17h.',
    aPartir: 'R$ 800',
    comoFunciona: [
      { titulo: 'Conte seu nível', texto: 'Pelo WhatsApp, diga se é a primeira vez ou se já anda de prancha e escolha um horário das 10h às 17h. A sessão é montada para o seu nível.' },
      { titulo: 'Equipamento', texto: 'Colete, prancha e cabo de reboque. Você recebe as orientações de saída e de segurança antes de entrar na água.' },
      { titulo: 'Na água', texto: 'O piloto do jetski controla a velocidade enquanto você aprende a se levantar e a manter o equilíbrio.' },
      { titulo: 'Sobe de nível', texto: 'Com prática, você tenta curvas, saltos na marola ou o reboque até a onda no Tow-in.' },
    ],
    porque: [
      'É a missão para quem quer mais do que passear: você é o protagonista.',
      'O piloto cuida da velocidade, você cuida só do equilíbrio.',
      'As imagens do drone ficam incríveis nessa modalidade.',
      'Cada sessão você sai melhor do que entrou.',
    ],
    valores: [
      { item: 'Wake Board', detalhe: '1 hora · Barra da Tijuca', preco: 'R$ 800' },
      { item: 'Tow-in', detalhe: '1 hora · Barra da Tijuca', preco: 'R$ 1.000' },
    ],
    foto: towOnda, fotoAlt: 'Surfista de colete amarelo descendo uma onda grande no Tow-in, com o jetski de apoio ao fundo, visto do drone', foco: '50% 50%',
    galeria: [
      { src: towOnda, alt: 'Tow-in visto do drone: surfista na parede da onda e o jetski logo atrás' },
      { src: towPerto, alt: 'Surfista de colete amarelo cavando a onda no Tow-in, com spray de água' },
      { src: droneRastro, alt: 'Rastro de espuma de dois jetskis visto do alto' },
    ],
  },
  {
    slug: 'lancha', fase: 4, nome: 'Lancha privada', nomeCurto: 'Lancha',
    periodo: 'Pôr do sol', hora: '17:40',
    missao: 'Sua turma, sua música e o sol se pondo no mar.',
    resumo: 'A lancha é só da sua turma, para 8, 10, 15 ou 20 pessoas, com churrasco incluso, saindo da Marina da Glória, da Urca ou da Barra da Tijuca. No jogo ela fecha o dia no pôr do sol, mas você escolhe o horário.',
    local: ['Marina da Glória', 'Urca', 'Barra da Tijuca'], duracoes: [], capacidades: ['8 pessoas', '10 pessoas', '15 pessoas', '20 pessoas'],
    horario: 'Todos os dias, com saídas em qualquer horário das 10h às 17h. Saindo no fim da tarde, vocês pegam o pôr do sol no mar.',
    aPartir: 'R$ 2.500',
    comoFunciona: [
      { titulo: 'Monte a turma', texto: 'Diga quantas pessoas vão: lanchas para 8, 10, 15 ou 20. A lancha é privada, só para o seu grupo, e o churrasco já está incluso.' },
      { titulo: 'Escolha o embarque e o horário', texto: 'Marina da Glória, Urca ou Barra da Tijuca, com saída em qualquer horário das 10h às 17h. O roteiro é combinado com o comandante.' },
      { titulo: 'Mar, música e mergulho', texto: 'Paradas para mergulho e para curtir com a sua playlist, com o Rio de cenário.' },
      { titulo: 'Pôr do sol a bordo', texto: 'Saindo no fim da tarde, o passeio termina com o sol se pondo no mar, o melhor horário para as fotos da turma.' },
    ],
    porque: [
      'É exclusiva: ninguém de fora, só a sua turma, com churrasco incluso.',
      'Aniversário, despedida, encontro de amigos ou empresa: cabe qualquer comemoração.',
      'O pôr do sol visto do mar é o fim de dia mais bonito do Rio.',
      'Três pontos de embarque para facilitar a vida de todo mundo.',
    ],
    valores: [
      { item: 'Lancha privada', detalhe: 'com churrasco incluso · 8, 10, 15 ou 20 pessoas', preco: 'A partir de R$ 2.500' },
    ],
    foto: lanchaReal, fotoAlt: 'Galera comemorando no flybridge de uma lancha da JETCOPA na Baía de Guanabara', foco: '50% 42%',
    galeria: [
      { src: lanchaReal, alt: 'Galera no flybridge da lancha' },
      { src: povLancha, alt: 'Do guidão do jetski: lancha e outro jetski perto da costa' },
    ],
  },
];

export const porSlug = (s: string) => servicos.find((x) => x.slug === s);
