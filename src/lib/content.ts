import menu from "@/content/menu.json";

// Textos fixos do site. O que o painel edita fica em src/content (ver server/content-files.ts).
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

/** Os serviços de cada área ficam em content/menu.json, que o painel edita. */
const base: Omit<Area, "services">[] = [
  {
    name: "Construção Civil e Arquitetura", slug: "construcao-civil-e-arquitetura", image: "/img/area-arquitetura.webp",
    text: "Para construir, reformar ou regularizar um imóvel.",
  },
  {
    name: "Química, Ambiental e Alimentos", slug: "quimica-ambiental-e-alimentos", image: "/img/area-quimica.webp",
    text: "Para analisar amostras e cumprir a legislação.",
  },
  {
    name: "Elétrica e Energia Solar", slug: "eletrica-e-energia-solar", image: "/img/area-eletrica.webp",
    text: "Para reduzir a conta de energia e refazer instalações.",
  },
  {
    name: "Projetos Mecânicos", slug: "projetos-mecanicos", image: "/img/area-mecanica.webp",
    text: "Para modelar, simular e desenvolver um produto.",
  },
  {
    name: "Gestão e Desenvolvimento de Negócios", slug: "gestao-e-desenvolvimento-de-negocios", image: "/img/area-gestao.webp",
    text: "Para abrir uma empresa ou organizar a que já existe.",
  },
  {
    name: "Tecnologia e Software", slug: "tecnologia-e-software", image: "/img/area-tecnologia.webp",
    text: "Para criar o site, o aplicativo ou o sistema da empresa.",
  },
];
export const areas: Area[] = base.map((a) => ({
  ...a,
  services: menu.find((m) => m.slug === a.slug)!.services.filter((s) => !("draft" in s)).map((s) => ({ name: s.name, href: `/${s.slug}` })),
}));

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

// Fontes: UFPel e UEG (1967, 1988, 2003); Lei 13.267/2016 no site do Planalto.
export const mej = [
  { year: "1967", title: "Começa em Paris", text: "Estudantes franceses fundam a primeira empresa júnior." },
  { year: "1988", title: "Chega ao Brasil", text: "As primeiras empresas juniores do país nascem em São Paulo." },
  { year: "2003", title: "Ganha uma confederação", text: "A Brasil Júnior passa a representar o movimento em todo o país." },
  { year: "2016", title: "Vira lei", text: "A Lei 13.267 define o que é uma empresa júnior e como ela funciona." },
];
