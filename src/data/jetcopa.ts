// Dados da JETCOPA. Edite aqui: os componentes leem tudo deste arquivo.
// Preços ainda não definidos: preencha `preco` (ex.: 'R$ 250') para exibir "A partir de R$ ___".
import jetski10 from '../assets/artes/jetski-10-minutos.png';
import jetski1h from '../assets/artes/jetski-1-hora.png';
import nascer from '../assets/artes/nascer-do-sol-copacabana.png';
import capa from '../assets/artes/capa-the-rio-experience.png';
import lanchaGalera from '../assets/recortes/lancha-galera.png';
import aereoPier from '../assets/recortes/aereo-pier.png';
import jetskiPiloto from '../assets/recortes/jetski-piloto.png';
import casal from '../assets/recortes/casal-por-do-sol.png';
import kite from '../assets/recortes/por-do-sol-kite.png';
import type { ImageMetadata } from 'astro';

export const contato = {
  site: 'jetcopa.com.br',
  instagram: 'jetcopa',
  instagramUrl: 'https://www.instagram.com/jetcopa/',
  whatsapp: '(21) 96699-6109',
  whatsappUrl: 'https://w.app/jetcopa',
  horario: 'Todos os dias, das 10h às 17h',
  cnpj: '68.256.356/0001-24',
  cadastur: '68.256.356/0001-24',
  ctaLabel: 'Reservar no WhatsApp',
};

export interface Servico {
  id: string;
  nome: string;
  missao: string;
  descricao: string;
  duracoes: string[];
  capacidades?: string[];
  embarque: string[];
  drone: boolean;
  novo?: boolean;
  preco?: string;
  arte?: ImageMetadata;
  arteAlt?: string;
  foco?: string; // object-position da arte no painel
}

export const servicos: Servico[] = [
  {
    id: 'jetski', nome: 'Jetski', missao: 'Missão: Jetski',
    descricao: 'Pilote pelo mar do Rio com a orla inteira de cenário. Escolha o tempo da sua fase.',
    duracoes: ['10 min', '30 min', '1 hora'], embarque: ['Copacabana', 'Barra da Tijuca'], drone: true,
    arte: jetski10, arteAlt: 'Ilustração de piloto acenando num jetski verde ao pôr do sol no Rio',
  },
  {
    id: 'lancha', nome: 'Lancha', missao: 'Missão: Lancha',
    descricao: 'Sua turma, música e o mar do Rio. Lanchas para até 8, 15 ou 25 pessoas.',
    duracoes: ['5 horas'], capacidades: ['8 pessoas', '15 pessoas', '25 pessoas'],
    embarque: ['Barra da Tijuca', 'Marina da Glória', 'Urca'], drone: false,
    foco: '68% 50%', arte: lanchaGalera, arteAlt: 'Ilustração de amigas comemorando numa lancha ao pôr do sol, com o Pão de Açúcar ao fundo',
  },
  {
    id: 'nascer-do-sol', nome: 'Nascer do sol', missao: 'Serviço novo',
    descricao: 'Comece o dia dentro do mar de Copacabana, vendo o sol sair no horizonte.',
    duracoes: [], embarque: ['Copacabana'], drone: true, novo: true,
    arte: nascer, arteAlt: 'Ilustração de mulher sentada numa prancha no mar de Copacabana ao nascer do sol',
  },
  {
    id: 'wake-tow', nome: 'Wake Board e Tow-in', missao: 'Novo veículo desbloqueado',
    descricao: 'Prancha nos pés e o mar do Rio passando rápido embaixo. Para quem quer subir o nível.',
    duracoes: [], embarque: [], drone: true,
  },
  {
    id: 'drone', nome: 'Drone', missao: 'Adicional',
    descricao: 'Imagens aéreas do seu jetski, nascer do sol, Wake Board ou Tow-in.',
    duracoes: [], embarque: [], drone: false,
  },
];

export const embarques = [
  { nome: 'Copacabana', servicos: ['Jetski', 'Nascer do sol'] },
  { nome: 'Barra da Tijuca', servicos: ['Jetski', 'Lancha'] },
  { nome: 'Marina da Glória', servicos: ['Lancha'] },
  { nome: 'Urca', servicos: ['Lancha'] },
];

export const galeria: { src: ImageMetadata; alt: string }[] = [
  { src: jetskiPiloto, alt: 'Piloto acelerando um jetski verde com o Pão de Açúcar ao fundo' },
  { src: jetski10, alt: 'Pôster Jetski 10 minutos' },
  { src: kite, alt: 'Pôr do sol na orla com kitesurf no céu' },
  { src: aereoPier, alt: 'Vista aérea de jetskis e lancha no píer' },
  { src: capa, alt: 'Mosaico JETCOPA The Rio Experience' },
  { src: jetski1h, alt: 'Pôster Jetski 1 hora com jetskis atracados' },
  { src: casal, alt: 'Casal no mar ao pôr do sol' },
  { src: nascer, alt: 'Pôster Nascer do sol Copacabana' },
  { src: lanchaGalera, alt: 'Amigas comemorando numa lancha' },
];
