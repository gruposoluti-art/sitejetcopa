// Dados da JETCOPA — fonte: Guia de Identidade.
// Preços ainda não definidos: preencha `preco` (ex.: 'R$ 250') para exibir "A partir de R$ ___".
import jetski10 from '../assets/artes/jetski-10-minutos.png';
import jetski1h from '../assets/artes/jetski-1-hora.png';
import nascer from '../assets/artes/nascer-do-sol-copacabana.png';
import type { ImageMetadata } from 'astro';

export const contato = {
  site: 'jetcopa.com.br',
  instagram: 'jetcopa',
  instagramUrl: 'https://www.instagram.com/jetcopa/',
  directUrl: 'https://ig.me/m/jetcopa',
  horario: 'Todos os dias, das 10h às 17h',
};

export interface Servico {
  id: string;
  palavra1: string;
  palavra2: string;
  missao: string;
  descricao: string;
  duracoes: string[];
  embarque: string[];
  drone: boolean;
  preco?: string;
  arte?: ImageMetadata;
  arteAlt?: string;
}

export const servicos: Servico[] = [
  {
    id: 'jetski', palavra1: 'Jetski', palavra2: 'Acelera!', missao: 'Missão: Jetski',
    descricao: 'Pilote pelo mar do Rio com a orla inteira de cenário. Escolha o tempo da sua fase.',
    duracoes: ['10 min', '30 min', '1 hora'], embarque: ['Copacabana', 'Barra'], drone: true,
    arte: jetski10, arteAlt: 'Ilustração de piloto acenando num jetski verde, com o pôr do sol e o Cristo Redentor ao fundo',
  },
  {
    id: 'lancha', palavra1: 'Lancha', palavra2: '5 horas', missao: 'Missão: Lancha',
    descricao: 'Cinco horas de mar com a sua turma: sol, música e a Baía de Guanabara só para vocês.',
    duracoes: ['5 horas'], embarque: ['Marina da Glória', 'Urca'], drone: false,
  },
  {
    id: 'nascer-do-sol', palavra1: 'Nascer do sol', palavra2: 'Copacabana', missao: 'Missão: Nascer do sol',
    descricao: 'Comece o dia dentro do mar, vendo o sol sair atrás do Rio. Uma cena para guardar.',
    duracoes: [], embarque: ['Copacabana'], drone: true,
    arte: nascer, arteAlt: 'Ilustração de mulher sentada numa prancha no mar de Copacabana ao nascer do sol, com o Pão de Açúcar ao fundo',
  },
  {
    id: 'wake-board', palavra1: 'Wake Board', palavra2: 'Desbloqueado', missao: 'Novo veículo desbloqueado',
    descricao: 'Prancha nos pés e o mar do Rio passando rápido embaixo. Adrenalina em cima da água.',
    duracoes: [], embarque: [], drone: true,
  },
  {
    id: 'tow-in', palavra1: 'Tow-in', palavra2: 'Nível máximo', missao: 'Missão: Tow-in',
    descricao: 'Rebocado em alta velocidade pelo mar. Para quem quer subir o nível da aventura.',
    duracoes: [], embarque: [], drone: true,
  },
];

export const embarques = [
  { nome: 'Copacabana', servicos: ['Jetski', 'Nascer do sol'] },
  { nome: 'Barra da Tijuca', servicos: ['Jetski'] },
  { nome: 'Marina da Glória', servicos: ['Lancha'] },
  { nome: 'Urca', servicos: ['Lancha'] },
];

export const artes = { jetski1h };
