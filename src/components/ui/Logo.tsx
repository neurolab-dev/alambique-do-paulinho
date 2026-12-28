import { asset } from "@/lib/asset";

type LogoProps = {
  size?: number;
  className?: string;
};

/**
 * TODO(placeholder): logo-teste.jpeg é um raster de trabalho, ainda não a
 * arte vetorial definitiva do cliente — ver marca/logo/logo-teste.jpeg e
 * docs/pendencias.md. Trocar por marca/logo/final/ (SVG) quando chegar.
 */
export function Logo({ size = 44, className }: LogoProps) {
  return (
    <img
      src={asset("marca/logo.jpg")}
      alt="Alambique do Paulinho"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
    />
  );
}
