/** Foto em P&B 4:5 num quadro com as cantoneiras laranja do visor (mesmo tratamento do retrato da Home). */
export function RetratoQuadro({ src, alt, legenda, className = "" }: { src: string; alt: string; legenda?: string; className?: string }) {
  return (
    <figure className={`relative ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden bg-ui-surface shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- arquivo já otimizado em /public (webp 960 px) */}
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      </div>
      <span aria-hidden="true" className="absolute -top-3 -left-3 h-8 w-8 border-t-2 border-l-2 border-brand-orange" />
      <span aria-hidden="true" className="absolute -top-3 -right-3 h-8 w-8 border-t-2 border-r-2 border-brand-orange" />
      <span aria-hidden="true" className="absolute -bottom-3 -left-3 h-8 w-8 border-b-2 border-l-2 border-brand-orange" />
      <span aria-hidden="true" className="absolute -right-3 -bottom-3 h-8 w-8 border-r-2 border-b-2 border-brand-orange" />
      {legenda && (
        <figcaption className="mt-5 flex justify-between font-mono text-[10px] tracking-[0.14em] text-ui-muted uppercase">
          <span>{legenda}</span>
          <span>MIKATI PROD</span>
        </figcaption>
      )}
    </figure>
  );
}
