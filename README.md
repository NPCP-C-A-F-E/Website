<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0C447C,50:185FA5,100:E24B4A&height=180&section=header&text=CIMATEC%20jr&fontSize=40&fontColor=ffffff&fontAlignY=40&desc=Projeto%20de%20Capacita%C3%A7%C3%A3o%20de%20Trainees&descAlignY=62&descColor=ffffffcc&animation=fadeIn" />

</div>

## 📋 Sobre o projeto

Redesign do site oficial da **CIMATEC jr**, empresa júnior do SENAI CIMATEC. O objetivo é modernizar a identidade visual, melhorar a experiência do usuário e comunicar melhor os serviços e cases da empresa para potenciais clientes.

Projeto desenvolvido como atividade final do programa **Trainee CIMATEC jr 2026.1**.

---

## ✨ Funcionalidades base

- Design responsivo
- Acessibilidade básica
- Otimização de SEO
- Validação de formulário

## 🚀Roadmap

- Implementação de scroll suave
- Navbar fixa
- Animações CSS

---

## 🎨 Design

O wireframe do projeto está sendo desenvolvido no **Figma**.

> 🔗 [Acessar protótipo no Figma](https://www.figma.com/design/Qov0CTTlQCMqa4wmAQnUGL/CIMATEC-jr-website?m=auto&t=0j4uEG8lHgiTxYn1-1)

---

## 🚀 Como rodar o projeto

```bash
# Clone o repositório
git clone -b novo-site https://github.com/NPCP-C-A-F-E/Website
cd Website

# Instale as dependências (precisa do Node.js 20.9 ou mais novo)
npm install

# Abra o site em http://localhost:3001 e o painel em http://localhost:3001/admin
npm run dev
```

---

## 📁 Estrutura de pastas

O site é um projeto só, em **Next.js**: as telas (front) e o que roda no servidor (back) ficam juntos em `src`.

```
public/            imagens
  img/             fotos e logos do layout
  media/           imagens de artigos, cases, serviços e do painel
scripts/           ferramentas em Python (importar o site antigo, conferir links)
src/
  app/             páginas: cada pasta é um endereço do site
    admin/         painel e a rota que grava o conteúdo (admin/api)
  components/
    layout/        cabeçalho, rodapé e animações, em todas as páginas
    sections/      blocos do site: banner, catálogo, diretoria, formulário
    pages/         modelos de página: artigo, case, serviço, área, categoria
    admin/         telas do painel
    ui.tsx         peças pequenas: botão, seta, engrenagem
  content/         conteúdo do site em JSON, editado pelo painel
  lib/             textos fixos e código usado pelas telas
    admin/         dados e regras do painel
  server/          só no servidor: lê e grava o conteúdo
```

---

## 👥 Equipe

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/alcehub">
        <img src="https://github.com/alcehub.png" width="80px" style="border-radius: 50%;" /><br />
        <sub><b>Alice Alves</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/lmnunes2002">
        <img src="https://github.com/lmnunes2002.png" width="80px" style="border-radius: 50%;" /><br />
        <sub><b>Lucas Nunes</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/EnzoAlmeida-Dev">
        <img src="https://github.com/EnzoAlmeida-Dev.png" width="80px" style="border-radius: 50%;" /><br />
        <sub><b>Enzo Almeida</b></sub>
      </a>
    </td>
  </tr>
</table>

---

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais como parte do programa Trainee da CIMATEC Jr.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:E24B4A,50:185FA5,100:0C447C&height=100&section=footer" />

</div>
