import { asset } from "@/lib/asset";

type LogoProps = {
  size?: number;
  className?: string;
};

/**
 * Logo aprovada em 2026-12-28, já redonda e com fundo transparente. Versão
 * leve, para tamanhos pequenos; na abertura (Hero) entra a marca/logo.webp.
 * Origem: marca/logo/final/.
 */
export function Logo({ size = 44, className }: LogoProps) {
  return (
    <img
      src={asset("marca/logo-pequena.webp")}
      alt="Alambique do Paulinho"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, flexShrink: 0 }}
    />
  );
}
