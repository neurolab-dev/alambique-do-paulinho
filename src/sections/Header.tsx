import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Botao } from "@/components/ui/Botao";
import { linkWhatsapp, mensagensWhatsapp } from "@/lib/whatsapp";

const NAV = [
  { rotulo: "Produtos", href: "#produtos" },
  { rotulo: "Processo", href: "#processo" },
  { rotulo: "Alambique", href: "#alambique" },
  { rotulo: "Origem", href: "#origem" },
  { rotulo: "Lugar", href: "#lugar" },
  { rotulo: "Contato", href: "#contato" },
];

export function Header() {
  const [rolado, setRolado] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolado(window.scrollY > 24);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-media ease-marca ${
        rolado ? "bg-palha-100 shadow-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-conteudo items-center justify-between gap-e6 px-e6 py-e3">
        <a href="#topo" className="flex items-center gap-e3">
          <Logo size={44} />
          <span className="font-display text-lg italic text-carvao">
            Alambique do Paulinho
          </span>
        </a>

        <nav className="hidden items-center gap-e6 lg:flex" aria-label="Seções da página">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-corpo text-sm text-carvao/70 transition-colors duration-rapida ease-marca hover:text-carvao"
            >
              {item.rotulo}
            </a>
          ))}
        </nav>

        <Botao
          variante="zap"
          href={linkWhatsapp(mensagensWhatsapp.geral())}
          className="!px-e4 !py-e2 text-xs md:!px-e6 md:!py-e3 md:text-sm"
        >
          WhatsApp
        </Botao>
      </div>
    </header>
  );
}
