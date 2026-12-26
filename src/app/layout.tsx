import type { Metadata, Viewport } from "next";
import { Red_Hat_Display } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloat } from "@/components/layout/footer-cta";
import { Header } from "@/components/layout/header";
import { Motion } from "@/components/layout/motion";
import { SiteOnly } from "@/components/layout/site-only";
import { navSections } from "@/server/site";
import "./globals.css";

const redHat = Red_Hat_Display({ subsets: ["latin"], variable: "--font-red-hat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://cimatecjr.com.br"),
  title: "Empresa Júnior de Engenharia em Salvador - CIMATEC jr",
  description: "Projetos de engenharia e arquitetura em Salvador, feitos pela empresa júnior do SENAI CIMATEC. Conheça as seis áreas e solicite um orçamento.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "CIMATEC jr", images: ["/img/equipe.webp"] },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false }, // protótipo: remover no lançamento
};
export const viewport: Viewport = { themeColor: "#19233e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={redHat.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body>
        <SiteOnly><Header sections={navSections} /></SiteOnly>
        <main id="conteudo">{children}</main>
        <SiteOnly>
          <Footer />
          <WhatsAppFloat />
          <Motion />
        </SiteOnly>
      </body>
    </html>
  );
}
