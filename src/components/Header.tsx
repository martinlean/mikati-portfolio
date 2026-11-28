"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { botaoPrimario } from "./estilos";
import { Logo } from "./Logo";

export function Header() {
  const [aberto, setAberto] = useState(false);
  const pathname = usePathname();
  const botaoRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const fechar = useCallback((devolverFoco: boolean) => {
    setAberto(false);
    if (devolverFoco) botaoRef.current?.focus();
  }, []);

  // Fecha ao trocar de rota.
  useEffect(() => {
    setAberto(false);
  }, [pathname]);

  // Esc fecha e devolve o foco ao botão; foco vai para o primeiro link ao abrir.
  useEffect(() => {
    if (!aberto) return;
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar(true);
    };
    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [aberto, fechar]);

  const ativo = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-cream/10 bg-brand-charcoal/90 backdrop-blur supports-[backdrop-filter]:bg-brand-charcoal/75">
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <Logo />

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm tracking-wide">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={ativo(item.href) ? "page" : undefined}
                  className="text-brand-cream/80 transition-colors duration-150 hover:text-brand-white aria-[current=page]:text-brand-white aria-[current=page]:underline aria-[current=page]:decoration-brand-orange aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
                >
                  {item.rotulo}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contato" className={botaoPrimario}>
                Iniciar projeto
              </Link>
            </li>
          </ul>
        </nav>

        <button
          ref={botaoRef}
          type="button"
          className="inline-flex h-11 items-center gap-3 px-1 text-sm tracking-widest uppercase md:hidden"
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          onClick={() => setAberto((v) => !v)}
        >
          <span>{aberto ? "Fechar" : "Menu"}</span>
          <span aria-hidden="true" className="relative block h-3 w-5">
            <span
              className={`absolute left-0 h-0.5 w-5 bg-brand-cream transition-transform duration-300 ${aberto ? "top-1.5 rotate-45" : "top-0"}`}
            />
            <span
              className={`absolute left-0 h-0.5 w-5 bg-brand-orange transition-transform duration-300 ${aberto ? "top-1.5 -rotate-45" : "top-2.5"}`}
            />
          </span>
        </button>
      </div>

      <div
        id="menu-mobile"
        ref={menuRef}
        hidden={!aberto}
        className="fixed inset-x-0 top-[var(--header-h)] bottom-0 overflow-y-auto bg-brand-charcoal px-4 pt-8 pb-12 sm:px-6 md:hidden"
      >
        <nav aria-label="Principal (mobile)">
          <ul className="flex flex-col gap-2">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={ativo(item.href) ? "page" : undefined}
                  onClick={() => fechar(false)}
                  className="block py-3 font-display text-4xl font-medium text-brand-cream aria-[current=page]:text-brand-orange"
                >
                  {item.rotulo}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/contato" onClick={() => fechar(false)} className={`${botaoPrimario} mt-10 w-full py-4 text-base`}>
            Iniciar projeto
          </Link>
        </nav>
      </div>
    </header>
  );
}
