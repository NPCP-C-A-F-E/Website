import { Button } from "@/components/ui";

export const metadata = { title: "Página não encontrada - CIMATEC jr" };

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-start justify-center pt-18">
      <h1 className="text-display">Página não encontrada</h1>
      <p className="mt-3 text-lg">O endereço mudou ou não existe mais.</p>
      <Button href="/solucoes-de-engenharia-em-salvador" arrow className="mt-6">Ver as soluções</Button>
    </div>
  );
}
