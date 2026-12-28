import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { IconeWhatsapp } from "./IconeWhatsapp";

type Variante = "primario" | "zap" | "cobre" | "fantasma";

const classesBase =
  "inline-flex items-center justify-center gap-e2 rounded-full px-e6 py-e3 font-corpo text-sm font-semibold tracking-tight transition-all duration-rapida ease-marca active:translate-y-px";

const classesPorVariante: Record<Variante, string> = {
  primario: "bg-marca-forte text-texto-inverso hover:bg-verde-500",
  zap: "bg-whatsapp text-white font-semibold hover:brightness-110",
  cobre: "bg-cobre-500 text-white hover:bg-cobre-700",
  fantasma: "bg-transparent text-texto border border-borda-forte hover:border-acento hover:text-acento",
};

type PropsComuns = {
  variante?: Variante;
  comIconeZap?: boolean;
  children: ReactNode;
  className?: string;
};

type PropsLink = PropsComuns &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; onClick?: never | (() => void) };

type PropsBotao = PropsComuns &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export function Botao(props: PropsLink | PropsBotao) {
  const { variante = "primario", comIconeZap, children, className = "", ...resto } = props;
  const classes = `${classesBase} ${classesPorVariante[variante]} ${className}`;
  const icone = comIconeZap ?? variante === "zap";

  if ("href" in props && props.href) {
    const { href, ...ancoraResto } = resto as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...ancoraResto}
      >
        {icone && <IconeWhatsapp className="h-4 w-4 flex-none" />}
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...(resto as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {icone && <IconeWhatsapp className="h-[17px] w-[17px] flex-none" />}
      {children}
    </button>
  );
}
