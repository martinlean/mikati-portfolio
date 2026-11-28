import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { linkSublinhado } from "./estilos";

export function Footer() {
  const { email, instagram, cidade } = site.contato;
  const ano = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-cream/10 bg-brand-charcoal">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr] lg:px-10">
        <div>
          <Image
            src="/brand/mikati-prod-negativo.png"
            alt="MIKATI PROD"
            width={2048}
            height={521}
            sizes="200px"
            className="h-10 w-auto object-contain"
          />
          {cidade && <p className="mt-6 text-sm text-ui-muted">{cidade}</p>}
        </div>

        <nav aria-label="Rodapé">
          <ul className="space-y-2 text-sm">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-brand-cream/80 hover:text-brand-white">
                  {item.rotulo}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacidade" className="text-brand-cream/80 hover:text-brand-white">
                Privacidade
              </Link>
            </li>
          </ul>
        </nav>

        {(email || instagram) && (
          <ul className="space-y-2 text-sm">
            {email && (
              <li>
                <a href={`mailto:${email}`} className={linkSublinhado}>
                  {email}
                </a>
              </li>
            )}
            {instagram && (
              <li>
                <a href={instagram.url} target="_blank" rel="noopener noreferrer" className={linkSublinhado}>
                  Instagram {instagram.rotulo}
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            )}
          </ul>
        )}
      </div>
      <div className="border-t border-brand-cream/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-ui-muted sm:px-6 lg:px-10">
          © {ano} {site.nome}. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
