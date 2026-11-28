import Image from "next/image";
import Link from "next/link";

/** Logo oficial (PNG original, sem redesenho). object-fit: contain, nunca esticado. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="MIKATI PROD — página inicial" className={`inline-flex shrink-0 ${className}`}>
      <Image
        src="/brand/mikati-prod-branco.png"
        alt="MIKATI PROD"
        width={2048}
        height={624}
        priority
        sizes="140px"
        className="h-9 w-auto object-contain sm:h-10"
      />
    </Link>
  );
}
