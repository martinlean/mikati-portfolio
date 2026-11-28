import { linkEmail, linkWhatsapp, site } from "@/config/site";
import { botaoPrimario, botaoSecundario } from "./estilos";

/** Botões de contato reais. Canal não configurado = botão não aparece. */
export function ContatoBotoes({
  mensagem,
  assunto,
  mostrarInstagram = false,
  className = "",
}: {
  mensagem?: string;
  assunto?: string;
  mostrarInstagram?: boolean;
  className?: string;
}) {
  const whatsapp = linkWhatsapp(mensagem);
  const email = linkEmail(assunto);
  const instagram = mostrarInstagram ? site.contato.instagram : null;

  if (!whatsapp && !email && !instagram) {
    return (
      <p className={`text-sm text-ui-muted ${className}`}>
        <span className="font-mono text-brand-orange">[a inserir]</span> Canais de contato (WhatsApp, e-mail e
        Instagram) ainda não configurados.
      </p>
    );
  }

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {whatsapp && (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={botaoPrimario}>
          Conversar no WhatsApp
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      )}
      {email && (
        <a href={email} className={botaoSecundario}>
          Enviar e-mail
        </a>
      )}
      {instagram && (
        <a href={instagram.url} target="_blank" rel="noopener noreferrer" className={botaoSecundario}>
          Instagram {instagram.rotulo}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      )}
    </div>
  );
}
