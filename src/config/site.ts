/**
 * Configuração do site. Contatos vêm SÓ de variáveis NEXT_PUBLIC_* (ver .env.example).
 * Nada de valor inventado: campo vazio vira `null` e o botão correspondente não aparece.
 */

function limpar(valor: string | undefined): string | null {
  const v = valor?.trim();
  return v ? v : null;
}

function normalizarWhatsapp(valor: string | null): string | null {
  if (!valor) return null;
  const digitos = valor.replace(/\D/g, "");
  return digitos.length >= 10 ? digitos : null;
}

function normalizarInstagram(valor: string | null): { url: string; rotulo: string } | null {
  if (!valor) return null;
  if (/^https?:\/\//i.test(valor)) {
    const usuario = valor.replace(/\/+$/, "").split("/").pop() ?? valor;
    return { url: valor, rotulo: `@${usuario.replace(/^@/, "")}` };
  }
  const usuario = valor.replace(/^@/, "");
  return { url: `https://www.instagram.com/${usuario}/`, rotulo: `@${usuario}` };
}

function normalizarUrl(valor: string | null): string {
  return (valor ?? "http://localhost:3000").replace(/\/+$/, "");
}

const whatsapp = normalizarWhatsapp(limpar(process.env.NEXT_PUBLIC_WHATSAPP));
const email = limpar(process.env.NEXT_PUBLIC_EMAIL);

export const site = {
  nome: "MIKATI PROD",
  titular: "Bernardo Micati",
  descricao:
    "Portfólio audiovisual da MIKATI PROD — filmmaking, direção e edição por Bernardo Micati.",
  url: normalizarUrl(limpar(process.env.NEXT_PUBLIC_SITE_URL)),
  urlConfigurada: limpar(process.env.NEXT_PUBLIC_SITE_URL) !== null,
  contato: {
    whatsapp,
    email,
    instagram: normalizarInstagram(limpar(process.env.NEXT_PUBLIC_INSTAGRAM)),
    cidade: limpar(process.env.NEXT_PUBLIC_CITY),
  },
  /** Mostra as marcas "proposta" em textos ainda não aprovados pelo titular. */
  mostrarMarcasDeRevisao: process.env.NEXT_PUBLIC_MOSTRAR_REVISAO !== "false",
  nav: [
    { href: "/projetos", rotulo: "Projetos" },
    { href: "/sobre", rotulo: "Sobre" },
    { href: "/contato", rotulo: "Contato" },
  ],
} as const;

/** Link de WhatsApp com mensagem pré-preenchida (ex.: projeto de origem). `null` se não configurado. */
export function linkWhatsapp(mensagem?: string): string | null {
  if (!site.contato.whatsapp) return null;
  const base = `https://wa.me/${site.contato.whatsapp}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}

/** Link mailto com assunto opcional. `null` se não configurado. */
export function linkEmail(assunto?: string): string | null {
  if (!site.contato.email) return null;
  return assunto
    ? `mailto:${site.contato.email}?subject=${encodeURIComponent(assunto)}`
    : `mailto:${site.contato.email}`;
}
