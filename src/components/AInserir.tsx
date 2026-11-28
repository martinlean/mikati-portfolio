/**
 * Placeholder sempre rotulado "[a inserir]". Nunca preencher com conteúdo inventado.
 * `proporcao` reserva o espaço da mídia que virá (evita CLS).
 */
export function AInserir({
  rotulo,
  proporcao,
  className = "",
}: {
  rotulo: string;
  proporcao?: string;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={`flex items-center justify-center border border-dashed border-brand-cream/20 bg-ui-surface p-6 text-center text-sm text-ui-muted ${className}`}
      style={proporcao ? { aspectRatio: proporcao.replace(":", " / ") } : undefined}
    >
      <span>
        <span className="font-mono text-brand-orange">[a inserir]</span> {rotulo}
      </span>
    </div>
  );
}
