import type { EditorialPhoto, QrOriginItem } from "@/lib/types";

export const SITE_CONTENT = {
  brandLabel: "encruza | casa criativa",
  title: "Buscar longe, lugares perto",
  heroSubtitle: "Deixe aqui a sua história.",
  heroCtaPrimary: "Deixar minha história",
  heroCtaSecondary: "Ver mural ao vivo",
  heroBackgroundImage: "/editorial/equipe-encruza.webp",

  aboutSectionNumber: "01 / 05",
  aboutHeadline: "Quão longe você já foi para poder estar perto?",
  aboutParagraphs: [
    "Mais do que uma pergunta sobre distância física, este projeto nasce para escutar memórias familiares, pertencimento e identidade.",
    "A partir das nossas próprias origens — muitas delas ligadas ao interior da Bahia —, reunimos histórias reais que atravessam gerações e revelam o Brasil que mora dentro de casa.",
  ],

  editorialSectionNumber: "02 / 05",
  editorialTitle: "Editorial de fotos",
  editorialSubtitle:
    "Retratos, casas e paisagens que guardam os caminhos percorridos antes de nós.",

  mediaSectionNumber: "03 / 05",
  mesacast: {
    title: "Mesacast",
    episodeTitle: "Episódio 01 — Luísa",
    description:
      "Conversa aberta sobre memória, território e os bastidores das histórias de família.",
    audioUrl: "/audio/podcast-luisa.mp3",
    durationSeconds: 1070,
    waveform: [
      0.74, 0.6, 0.71, 0.62, 0.83, 0.61, 0.65, 0.67, 0.58, 0.67, 0.66, 0.89,
      0.76, 0.77, 0.8, 0.67, 0.71, 0.82, 0.73, 0.55, 0.67, 0.62, 0.57, 0.62,
      0.8, 0.63, 0.6, 0.63, 0.62, 0.64, 0.66, 0.65, 0.52, 0.72, 0.79, 0.75,
      0.78, 0.75, 0.8, 1, 0.75, 0.68, 0.75, 0.6, 0.53, 0.67, 0.58, 0.6,
    ],
    // Cole aqui o link completo do YouTube se publicar versão em vídeo (ex.: "https://www.youtube.com/watch?v=...")
    youtubeUrl: "",
  },
  documentary: {
    title: "Documentário",
    description:
      "Uma história real, contada em primeira pessoa a partir de quem viveu e preservou essas lembranças.",
    buttonLabel: "Assistir ao documentário",
    videoUrl: "/video/documentario.mp4",
    posterUrl: "/video/documentario-poster.webp",
    durationSeconds: 793,
    // Link externo opcional (deixe vazio para reproduzir direto aqui no modal do site)
    url: "",
  },

  formSectionNumber: "04 / 05",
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
    cityPlaceholder: "Ex.: Salvador, Feira de Santana...",
    consentLabel: "Autorizo a exibição desta história neste site.",
    submitLabel: "Enviar minha história",
    submittingLabel: "Enviando história...",
    privacyWarning: "Não inclua telefone, endereço ou outros dados pessoais.",
    thankYouTitle: "História recebida no mural!",
    thankYouBody:
      "Obrigado por compartilhar essa memória. Ela já está aparecendo logo abaixo para todo mundo ler.",
    sendAnotherLabel: "Contar outra história",
  },

  wallSectionNumber: "05 / 05",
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
    id: "editorial-01",
    src: "/editorial/editorial-01.webp",
    alt: "Mulher de óculos preparando alimentos pela janela de madeira da cozinha",
    caption: "Retrato na janela da cozinha",
    aspect: "portrait",
  },
  {
    id: "editorial-02",
    src: "/editorial/editorial-02.webp",
    alt: "Casa simples de reboco com porta e janela de madeira sob céu azul aberto",
    caption: "Casa no campo sob céu azul",
    aspect: "portrait",
  },
  {
    id: "editorial-03",
    src: "/editorial/editorial-03.webp",
    alt: "Pessoa com chapéu de palha trabalhando com enxada na roça de mandioca",
    caption: "Trabalho na roça de mandioca",
    aspect: "portrait",
  },
  {
    id: "editorial-04",
    src: "/editorial/editorial-04.webp",
    alt: "Cacho de jacas maduras no tronco da jaqueira no quintal da casa",
    caption: "Jaqueira no quintal",
    aspect: "portrait",
  },
  {
    id: "editorial-05",
    src: "/editorial/editorial-05.webp",
    alt: "Varanda coberta com teto de madeira, mesa rústica e fogão a lenha ao fundo",
    caption: "Varanda com mesa e fogão a lenha",
    aspect: "portrait",
  },
  {
    id: "editorial-06",
    src: "/editorial/editorial-06.webp",
    alt: "Cachorro descansando na areia à sombra de uma mangueira carregada",
    caption: "Sombra da mangueira",
    aspect: "portrait",
  },
  {
    id: "editorial-07",
    src: "/editorial/editorial-07.webp",
    alt: "Varal de madeira com mantas de carne secando ao sol e céu azul",
    caption: "Carne de sol secando ao vento",
    aspect: "portrait",
  },
  {
    id: "editorial-08",
    src: "/editorial/editorial-08.webp",
    alt: "Terreiro amplo de areia diante de casa rural com telhado cerâmico e árvore frondosa",
    caption: "Terreiro e casa rural",
    aspect: "portrait",
  },
  {
    id: "editorial-09",
    src: "/editorial/editorial-09.webp",
    alt: "Pessoa de chapéu de palha cuidando da plantação de mandioca com enxada",
    caption: "Plantação de mandioca",
    aspect: "portrait",
  },
  {
    id: "editorial-10",
    src: "/editorial/editorial-10.webp",
    alt: "Fogão a lenha revestido de cerâmica com feixe de galhos secos empilhados",
    caption: "Fogão a lenha e madeira",
    aspect: "portrait",
  },
  {
    id: "editorial-11",
    src: "/editorial/editorial-11.webp",
    alt: "Gato tricolor sobre telhado ondulado entre folhas de coqueiro e céu azul",
    caption: "Gato sobre o telhado",
    aspect: "portrait",
  },
  {
    id: "editorial-12",
    src: "/editorial/editorial-12.webp",
    alt: "Monte de castanhas de caju secando ao sol no piso de cimento do quintal",
    caption: "Castanhas de caju ao sol",
    aspect: "portrait",
  },
  {
    id: "editorial-13",
    src: "/editorial/editorial-13.webp",
    alt: "Tronco largo de árvore antiga junto a mureta baixa azul no terreiro",
    caption: "Tronco antigo no terreiro",
    aspect: "portrait",
  },
  {
    id: "editorial-14",
    src: "/editorial/editorial-14.webp",
    alt: "Galhos de lenha seca e cavadeira encostados na parede de tijolo aparente",
    caption: "Lenha seca e cavadeira",
    aspect: "portrait",
  },
  {
    id: "editorial-15",
    src: "/editorial/editorial-15.webp",
    alt: "Mesa de madeira gasta e banco sob a varanda iluminada pelo sol de fora",
    caption: "Mesa de madeira na varanda",
    aspect: "portrait",
  },
  {
    id: "editorial-16",
    src: "/editorial/editorial-16.webp",
    alt: "Pátio de areia com folhas secas entre casas rurais e tronco da árvore à sombra",
    caption: "Pátio entre casas",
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
