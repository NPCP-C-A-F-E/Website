// Conteúdo real do site atual. No projeto final, tudo isto vem do painel (CMS).
export const LIVE = "https://cimatecjr.com.br/";
/** Telefones publicados na página de contato atual. Falta confirmar qual deles é o WhatsApp. */
export const PHONES = ["(71) 8231-5287", "(71) 9172-7731"];
export const CONTACT_WHATSAPP = "/contato"; // trocar por https://wa.me/55… quando o número for confirmado
export const INSTAGRAM = "https://www.instagram.com/cimatecjr/";
export const LINKEDIN = "https://www.linkedin.com/company/cimatecjr/";

/** Canal que publica os vídeos usados no site atual. */
export const YOUTUBE = "https://www.youtube.com/@cimatecjr1938";

export type Service = { name: string; href: string };
export type Area = { name: string; slug: string; image: string; text: string; services: Service[] };

const s = (name: string, slug: string): Service => ({ name, href: "/" + slug });

export const areas: Area[] = [
  {
    name: "Construção Civil e Arquitetura", slug: "construcao-civil-e-arquitetura", image: "/img/area-arquitetura.webp",
    text: "Para construir, reformar ou regularizar um imóvel.",
    services: [s("Projeto Arquitetônico", "projeto-arquitetura"), s("Design de Interiores", "design-de-interiores"), s("Layout 3D e Renderização", "layout-3d-e-renderizacao"), s("Levantamento Cadastral", "levantamento-cadastral")],
  },
  {
    name: "Química, Ambiental e Alimentos", slug: "quimica-ambiental-e-alimentos", image: "/img/area-quimica.webp",
    text: "Para analisar amostras e cumprir a legislação.",
    services: [{ name: "Análise de Água", href: "/analise-de-agua" }, s("Análises Químicas", "analises-quimicas"), s("Rotulagem", "rotulagem"), s("Boas Práticas de Fabricação", "boas-praticas-de-fabricacao"), s("Consultoria em Engenharia Química", "consultoria-em-engenharia-quimica"), s("Resíduos Sólidos (PGRS)", "plano-de-gerenciamento-de-residuos-solidos-pgrs")],
  },
  {
    name: "Elétrica e Energia Solar", slug: "eletrica-e-energia-solar", image: "/img/area-eletrica.webp",
    text: "Para reduzir a conta de energia e refazer instalações.",
    services: [s("Instalações Elétricas", "projeto-de-instalacoes-eletricas"), s("Sistemas Fotovoltaicos", "projeto-de-sistemas-fotovoltaicos")],
  },
  {
    name: "Projetos Mecânicos", slug: "projetos-mecanicos", image: "/img/area-mecanica.webp",
    text: "Para modelar, simular e desenvolver um produto.",
    services: [s("Modelagem 2D", "modelagem-2d"), s("Modelagem 3D", "modelagem-3d"), s("Desenvolvimento de Produtos", "desenvolvimento-de-produtos")],
  },
  {
    name: "Gestão e Desenvolvimento de Negócios", slug: "gestao-e-desenvolvimento-de-negocios", image: "/img/area-gestao.webp",
    text: "Para abrir uma empresa ou organizar a que já existe.",
    services: [s("Plano de Negócios", "plano-de-negocios"), s("Estudo de Viabilidade", "estudo-de-viabilidade"), s("Planejamento Estratégico", "planejamento-estrategico"), s("Planejamento Financeiro", "planejamento-financeiro"), s("Plano de Marketing", "plano-de-marketing"), s("Dashboard Empresarial", "dashboard-empresarial")],
  },
  {
    name: "Tecnologia e Software", slug: "tecnologia-e-software", image: "/img/area-tecnologia.webp",
    text: "Para criar o site, o aplicativo ou o sistema da empresa.",
    services: [s("Sistemas Web", "sistemas-web"), s("Desenvolvimento de Websites", "desenvolvimento-de-websites"), s("Aplicativos Móveis", "aplicativos-moveis")],
  },
];

// Depoimentos publicados no site atual. Autorização de uso ainda a confirmar.
export const quotes = [
  { name: "Gustavo Costa", role: "Projeto de rotulagem", text: "O projeto de rotulagem foi FUNDAMENTAL para o crescimento da nossa marca. A reforma (na marca) possibilitou um aumento das nossas vendas e até parcerias com vitrines de maior porte." },
  { name: "Gilson Cardoso", role: "Desenvolvimento de produto", text: "Foi um grande projeto de desenvolvimento de produto! A equipe de projetistas tratou do meu problema com cuidado e excelência, foram atenciosos. Atendimento de ótima qualidade." },
  { name: "Wanusa Santos", role: "Ello Atacadão", text: "Tivemos resultados positivos sim, ajudou muito a nos comunicar na empresa de forma que todo o grupo tenha a mesma visão, estamos aos poucos implementando as ideias geradas em nossos encontros." },
];

export const partners = ["Acelera CIMATEC", "Cubos", "Cervejaria Ambev", "FH Engenharia Ambiental", "CIEB, Sistema FIEB", "Oris Engenharia", "Projetti 3D", "Pilottiz Arquitetura e Design", "Siamac Soluções Inteligentes"];

export const steps = [
  { title: "Solicitação", text: "Você conta o que precisa pelo formulário ou pelo WhatsApp." },
  { title: "Diagnóstico", text: "Buscamos a solução adequada ao seu pedido." },
  { title: "Desenvolvimento", text: "Criamos o projeto ao seu lado." },
  { title: "Entrega", text: "Entregamos depois de validar o resultado com você." },
];

export const waterFaq = [
  { q: "O que a análise verifica?", a: "Depende do uso da água. Entre os itens possíveis estão pH, dureza, cloro, sais dissolvidos, metais, bactérias e coliformes." },
  { q: "Que tipo de água pode ser analisada?", a: "Água para consumo, de poço, de piscina e de processo industrial." },
  { q: "Quem faz os ensaios?", a: "Laboratórios parceiros credenciados. A CIMATEC jr conduz o projeto com você." },
  { q: "Vocês dizem se a água precisa de tratamento?", a: "Sim. Avaliamos a necessidade de tratamento a partir da norma vigente e do uso que você faz da água." },
  { q: "Vocês analisam outras amostras?", a: "Sim: efluentes, solos, alimentos, bebidas e peças de metal." },
];

// ---------- Sobre nós ----------
/** Missão: publicada no site atual. Visão e valores: null até a diretoria enviar o texto oficial. */
export const mission = "Formar empreendedores através da vivência empresarial.";
export const vision: string | null = null;
export const values: string[] | null = null;

/** Preencher com a diretoria atual. Campos null aparecem como pendentes na página. Foto em public/img, vertical (4:5). */
export type Director = { name: string | null; department: string | null; photo: string | null; bio: string | null };
export const directors: Director[] = Array.from({ length: 5 }, () => ({ name: null, department: null, photo: null, bio: null }));

// Fontes: UFPel e UEG (1967, 1988, 2003); Lei 13.267/2016 no site do Planalto.
export const mej = [
  { year: "1967", title: "Começa em Paris", text: "Estudantes franceses fundam a primeira empresa júnior." },
  { year: "1988", title: "Chega ao Brasil", text: "As primeiras empresas juniores do país nascem em São Paulo." },
  { year: "2003", title: "Ganha uma confederação", text: "A Brasil Júnior passa a representar o movimento em todo o país." },
  { year: "2016", title: "Vira lei", text: "A Lei 13.267 define o que é uma empresa júnior e como ela funciona." },
];
