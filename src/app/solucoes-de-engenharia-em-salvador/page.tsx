import type { Metadata } from "next";
import { Catalog } from "@/components/sections/catalog";

export const metadata: Metadata = {
  title: "Soluções de Engenharia em Salvador - CIMATEC jr",
  description: "Os serviços da CIMATEC jr em seis áreas: arquitetura, química, elétrica, mecânica, gestão e tecnologia. Encontre o que você precisa.",
  alternates: { canonical: "/solucoes-de-engenharia-em-salvador" },
};

export default function Solucoes() {
  return <Catalog />;
}
