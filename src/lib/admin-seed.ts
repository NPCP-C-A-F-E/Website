import type { Item } from "./admin-store";
import { partners, quotes } from "./content";
import { areaOf, cases, posts, services } from "./site";

/** Conteúdo atual do site no formato do painel. Só no servidor. */
export const seeds: Record<string, Item[]> = {
  artigos: posts.map((p) => ({ id: p.slug, status: "publicado", titulo: p.title, categoria: p.category.name, resumo: p.excerpt, imagem: p.image?.src ?? "" })),
  cases: cases.map((c) => ({ id: c.slug, status: "publicado", titulo: c.title, cliente: c.client, oque: c.work, texto: c.text, imagem: c.image?.src ?? "", depoimento: c.quote?.text ?? "", quem: c.quote?.name ?? "", metaTitle: c.metaTitle, description: c.description })),
  servicos: services.map((x) => ({ id: x.slug, status: "publicado", nome: x.name, area: areaOf(x.slug).name, imagem: x.image?.src ?? "", metaTitle: x.title, description: x.description })),
  banner: [
    { id: "equipe", status: "publicado", titulo: "Projetos de engenharia em Salvador", frase: "A empresa júnior do SENAI CIMATEC já fez mais de 150 projetos, de análise de água a sistemas web.", imagem: "/img/banner-equipe.webp", alt: "Doze membros da CIMATEC jr de camisa azul, lado a lado" },
    { id: "qualidade", status: "publicado", titulo: "Qualidade e transparência", frase: "Em cada etapa do projeto, do primeiro contato à entrega.", imagem: "/img/banner-qualidade.webp", alt: "Cinco membros da CIMATEC jr abraçados, sorrindo" },
  ],
  diretores: [],
  parceiros: partners.map((nome, i) => ({ id: `parceiro-${i + 1}`, status: "publicado", nome, logo: `/img/parceiro-${i + 1}.webp` })),
  depoimentos: quotes.map((q, i) => ({ id: `depoimento-${i + 1}`, status: "publicado", nome: q.name, contexto: q.role, texto: q.text, autorizado: "A confirmar" })),
};
