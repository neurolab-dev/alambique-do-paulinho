import { useState } from "react";
import { AgeGate } from "@/components/AgeGate";
import { AvisoCookies } from "@/components/AvisoCookies";
import { Header } from "@/sections/Header";
import { Hero } from "@/sections/Hero";
import { Jornada } from "@/sections/Jornada";
import { Alambique } from "@/sections/Alambique";
import { EsquemaDestilacao } from "@/sections/EsquemaDestilacao";
import { Produtos } from "@/sections/Produtos";
import { Origem } from "@/sections/Origem";
import { Lugar } from "@/sections/Lugar";
import { Instagram } from "@/sections/Instagram";
import { CtaFinal } from "@/sections/CtaFinal";
import { Footer } from "@/sections/Footer";

export default function App() {
  const [idadeConfirmada, setIdadeConfirmada] = useState(false);

  return (
    <>
      <AgeGate aoLiberar={() => setIdadeConfirmada(true)} />
      <Header />
      <main>
        <Hero />
        <Jornada />
        <Alambique />
        <EsquemaDestilacao />
        <Produtos />
        <Origem />
        <Lugar />
        <Instagram />
        <CtaFinal />
      </main>
      <Footer />
      <AvisoCookies liberado={idadeConfirmada} />
    </>
  );
}
