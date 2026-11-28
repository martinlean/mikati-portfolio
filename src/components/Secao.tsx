/** Seção editorial numerada ("01 / TRABALHOS SELECIONADOS"). */
export function Secao({
  id,
  numero,
  rotulo,
  titulo,
  children,
  className = "",
}: {
  id?: string;
  numero?: string;
  rotulo: string;
  titulo?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const idTitulo = id ? `${id}-titulo` : undefined;
  return (
    <section id={id} aria-labelledby={titulo ? idTitulo : undefined} className={`border-t border-brand-cream/10 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <p className="mb-6 text-xs font-medium tracking-[0.25em] text-ui-muted uppercase">
          {numero && <span className="text-brand-orange">{numero} / </span>}
          {rotulo}
        </p>
        {titulo && (
          <h2 id={idTitulo} className="mb-10 max-w-4xl text-4xl leading-[1.05] font-medium uppercase sm:text-6xl">
            {titulo}
          </h2>
        )}
        {children}
      </div>
    </section>
  );
}
