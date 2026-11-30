import type { EditorialPhoto, QrOriginItem } from "@/lib/types";

export const SITE_CONTENT = {
  brandLabel: "encruza | casa criativa",
  title: "Buscar longe, lugares perto",
  heroSubtitle: "Deixe aqui a sua história.",
  heroCtaPrimary: "Deixar minha história",
  heroCtaSecondary: "Ver mural ao vivo",
  heroBackgroundImage: "/editorial/equipe-encruza.webp",

  aboutSectionNumber: "01/05",
  aboutHeadline: "Quão longe você já foi para poder estar perto?",
  aboutParagraphs: [
    "Mais do que uma pergunta sobre distância física, este projeto nasce para escutar memórias familiares, pertencimento e identidade.",
    "A partir das nossas próprias origens — muitas delas ligadas ao interior da Bahia —, reunimos histórias reais que atravessam gerações e revelam o Brasil que mora dentro de casa.",
  ],

  editorialSectionNumber: "02/05",
  editorialTitle: "Editorial de fotos",
  editorialSubtitle:
    "Retratos, casas e paisagens que guardam os caminhos percorridos antes de nós.",

  mediaSectionNumber: "03/05",
  mesacast: {
    title: "Mesacast",
    description:
      "Conversa aberta com a equipe e convidados sobre memória, território e os bastidores das histórias de família.",
    // Cole aqui o link completo do YouTube quando estiver publicado (ex.: "https://www.youtube.com/watch?v=...")
    youtubeUrl: "",
  },
  documentary: {
    title: "Documentário",
    description:
      "Uma história real, contada em primeira pessoa a partir de quem viveu e preservou essas lembranças.",
    buttonLabel: "Assistir ao documentário",
    // Cole aqui o link final do documentário quando estiver no ar
    url: "",
  },

  formSectionNumber: "04/05",
  form: {
    title: "Conte a história de uma família.",
    supportText:
      "Pode ser a sua ou a de uma família que você conhece. Algo que marcou, que alguém te contou, que você nunca esqueceu.",
    choiceLabel: "De quem é essa história?",
    choiceOptions: [
      {
        value: "minha_familia" as const,
        label: "É a minha família",
        hint: "Algo vivido por você ou pelos seus.",
      },
      {
        value: "familia_conhecida" as const,
        label: "É uma família que eu conheço",
        hint: "Uma memória marcante de quem faz parte da sua caminhada.",
      },
    ],
    storyLabel: "Sua história",
    storyPlaceholder:
      "Conte aqui essa memória, lugar, pessoa ou acontecimento que você nunca esqueceu...",
    maxChars: 1000,
    authorLabel: "Nome ou apelido (opcional)",
    authorPlaceholder: "Como você gostaria de assinar?",
    anonymousToggleLabel: "Enviar sem nome (anônimo)",
    cityLabel: "Cidade (opcional)",
    cityPlaceholder: "Ex.: Salvador, Feira de Santana, São Paulo...",
    consentLabel: "Autorizo a exibição desta história neste site.",
    submitLabel: "Enviar minha história",
    submittingLabel: "Enviando história...",
    privacyWarning: "Não inclua telefone, endereço ou outros dados pessoais.",
    thankYouTitle: "História recebida no mural!",
    thankYouBody:
      "Obrigado por compartilhar essa memória. Ela já está aparecendo logo abaixo para todo mundo ler.",
    sendAnotherLabel: "Contar outra história",
  },

  wallSectionNumber: "05/05",
  wallTitle: "Histórias recebidas",
  wallEmptyTitle: "O mural está aberto para a primeira memória.",
  wallEmptyBody:
    "Assim que alguém enviar uma história pelo formulário acima, ela aparece aqui em tempo real.",

  footer: {
    team: ["Luísa", "Laísa", "Renivan", "Thiago", "Samira"],
    agency: "Agência Encruza",
    course: "UC Duale Band 2026/2",
  },
};

export const EDITORIAL_PHOTOS: EditorialPhoto[] = [
  {
    id: "equipe",
    src: "/editorial/equipe-encruza.webp",
    alt: "Integrantes do projeto reunidos diante de muro de pedra e parede descascada",
    caption: "Agência Encruza — quem conduz a escuta e a pesquisa",
    aspect: "landscape",
  },
  {
    id: "janela",
    src: "/editorial/janela-memoria.webp",
    alt: "Janela de madeira aberta em parede de taipa deixando entrar luz natural",
    caption: "Às vezes, para entender de onde viemos, olhamos pela janela de casa",
    aspect: "portrait",
  },
  {
    id: "oratorio",
    src: "/editorial/oratorio-flores.webp",
    alt: "Oratório de madeira pintado à mão com flores sobre mesa de pano estampado",
    caption: "Devoção, cuidado e objetos que atravessam gerações",
    aspect: "portrait",
  },
  {
    id: "casa-azul",
    src: "/editorial/casa-azul.webp",
    alt: "Fachada de casa simples azul claro com duas portas de madeira antigas",
    caption: "Portas que guardam chegadas, partidas e reencontros",
    aspect: "landscape",
  },
  {
    id: "sertao",
    src: "/editorial/sertao-bahia.webp",
    alt: "Terreno de terra batida e vegetação seca sob céu azul com nuvens",
    caption: "Interior da Bahia — o chão de onde parte a nossa narrativa",
    aspect: "landscape",
  },
  {
    id: "varanda",
    src: "/editorial/varanda-casa.webp",
    alt: "Casa rural de telhado cerâmico com lenha empilhada na varanda ao entardecer",
    caption: "O particular também conta a história do coletivo",
    aspect: "landscape",
  },
  {
    id: "retratos",
    src: "/editorial/retratos-memoria.webp",
    alt: "Mosaico com retratos de familiares em momentos cotidianos de trabalho, leitura e celebração",
    caption: "Memórias vivas de quem veio antes de nós",
    aspect: "portrait",
  },
];

export const QR_ORIGINS: QrOriginItem[] = [
  {
    slug: "geral",
    label: "Geral",
    description: "QR Code padrão para materiais gerais e compartilhamento",
  },
  {
    slug: "outdoor",
    label: "Outdoor",
    description: "Peças de mídia exterior e cartazes de rua",
  },
  {
    slug: "metro",
    label: "Metrô",
    description: "Painéis e cartazes no metrô",
  },
  {
    slug: "onibus",
    label: "Ponto de ônibus",
    description: "Abrigos e pontos de ônibus",
  },
  {
    slug: "apresentacao",
    label: "Apresentação (02/12)",
    description: "Slide e telão durante a apresentação ao vivo",
  },
];
