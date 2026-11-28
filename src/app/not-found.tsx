import Link from "next/link";
import { botaoSecundario } from "@/components/estilos";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-10">
      <p className="mb-4 text-xs tracking-[0.25em] text-brand-orange uppercase">404</p>
      <h1 className="text-5xl font-medium uppercase sm:text-7xl">Página não encontrada</h1>
      <p className="mt-6 max-w-xl text-ui-muted">Este endereço não existe ou o projeto ainda não foi publicado.</p>
      <Link href="/projetos" className={`${botaoSecundario} mt-10`}>
        Ver projetos
      </Link>
    </div>
  );
}
