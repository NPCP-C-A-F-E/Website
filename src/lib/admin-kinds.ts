/** O que o painel edita em cada parte do site. Acrescentar um campo aqui já o faz aparecer no formulário. */
export type Field = { key: string; label: string; type?: "text" | "area" | "html" | "image" | "select"; options?: string[]; hint?: string; ideal?: number; required?: boolean };
export type KindInfo = { name: string; one: string; novo: string; title: string; sub: string; image?: string; sortable?: boolean; page?: boolean; fields: Field[]; empty: string };

const seo: Field[] = [
  { key: "metaTitle", label: "Título no Google", ideal: 60 },
  { key: "description", label: "Descrição no Google", type: "area", ideal: 155 },
];

export const kinds: Record<string, KindInfo> = {
  artigos: {
    name: "Artigos", one: "artigo", novo: "Novo artigo", title: "titulo", sub: "categoria", image: "imagem", page: true, empty: "Nenhum artigo ainda.",
    fields: [
      { key: "titulo", label: "Título", required: true }, { key: "categoria", label: "Categoria", type: "select", required: true, options: ["Gestão e negócios", "Tecnologia", "Construção civil e segurança", "Inovação", "Energia", "Química e alimentos", "Sustentabilidade"] },
      { key: "resumo", label: "Resumo", type: "area", hint: "Aparece no destaque do blog." }, { key: "imagem", label: "Capa", type: "image" }, { key: "corpo", label: "Texto", type: "html" }, ...seo,
    ],
  },
  cases: {
    name: "Cases", one: "case", novo: "Novo case", title: "titulo", sub: "cliente", image: "imagem", page: true, empty: "Nenhum case ainda.",
    fields: [
      { key: "titulo", label: "Título", required: true }, { key: "cliente", label: "Cliente", required: true }, { key: "oque", label: "O que fizemos" }, { key: "texto", label: "O projeto", type: "area", required: true }, { key: "imagem", label: "Foto", type: "image" },
      { key: "depoimento", label: "Depoimento do cliente", type: "area", hint: "Só publique com autorização de quem falou." }, { key: "quem", label: "Quem disse" }, ...seo,
    ],
  },
  servicos: {
    name: "Serviços", one: "serviço", novo: "Novo serviço", title: "nome", sub: "area", image: "imagem", page: true, empty: "Nenhum serviço ainda.",
    fields: [
      { key: "nome", label: "Nome", required: true }, { key: "area", label: "Área", type: "select", required: true, options: ["Construção Civil e Arquitetura", "Química, Ambiental e Alimentos", "Elétrica e Energia Solar", "Projetos Mecânicos", "Gestão e Desenvolvimento de Negócios", "Tecnologia e Software"] },
      { key: "imagem", label: "Foto", type: "image" }, { key: "corpo", label: "Texto", type: "html" }, ...seo,
    ],
  },
  banner: {
    name: "Banner", one: "banner", novo: "Novo banner", title: "titulo", sub: "frase", image: "imagem", sortable: true, empty: "Nenhum banner. A home precisa de pelo menos um.",
    fields: [{ key: "titulo", label: "Título", required: true, ideal: 34 }, { key: "frase", label: "Frase", type: "area", ideal: 100 }, { key: "imagem", label: "Foto", type: "image", hint: "1920 × 800, sem texto na imagem e com as pessoas à direita.", required: true }, { key: "alt", label: "Descrição da foto", hint: "Lida em voz alta para quem não enxerga a imagem." }],
  },
  diretores: {
    name: "Diretores", one: "diretor", novo: "Cadastrar pessoa", title: "nome", sub: "departamento", image: "foto", sortable: true, empty: "Cadastre a diretoria atual para o carrossel do Sobre nós.",
    fields: [{ key: "nome", label: "Nome", required: true }, { key: "departamento", label: "Departamento", required: true }, { key: "foto", label: "Foto vertical", type: "image" }, { key: "bio", label: "Quem é", type: "area", ideal: 280, hint: "Duas ou três frases." }],
  },
  parceiros: {
    name: "Parceiros", one: "parceiro", novo: "Novo parceiro", title: "nome", sub: "", image: "logo", sortable: true, empty: "Nenhum parceiro ainda.",
    fields: [{ key: "nome", label: "Nome", required: true }, { key: "logo", label: "Logo", type: "image", required: true }],
  },
  depoimentos: {
    name: "Depoimentos", one: "depoimento", novo: "Novo depoimento", title: "nome", sub: "contexto", sortable: true, empty: "Nenhum depoimento ainda.",
    fields: [{ key: "nome", label: "Quem disse", required: true }, { key: "contexto", label: "Projeto ou empresa" }, { key: "texto", label: "Depoimento", type: "area", required: true }, { key: "autorizado", label: "Autorização de uso", type: "select", options: ["A confirmar", "Autorizado por escrito"] }],
  },
};
