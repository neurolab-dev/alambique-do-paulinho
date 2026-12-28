import type { ReactNode } from "react";

type CabecaSecaoProps = {
  eyebrow: string;
  titulo: string;
  children?: ReactNode;
};

export function CabecaSecao({ eyebrow, titulo, children }: CabecaSecaoProps) {
  return (
    <div className="mb-e8 max-w-[62ch]">
      <div className="mb-e4 flex items-center gap-e3 font-dado text-xs uppercase tracking-[0.18em] text-acento">
        <span className="h-[17px] w-[13px] flex-none rounded-oval bg-acento" aria-hidden="true" />
        {eyebrow}
      </div>
      <h2 className="text-2xl text-texto">{titulo}</h2>
      {children && <p className="mt-e4 text-texto-suave">{children}</p>}
    </div>
  );
}
