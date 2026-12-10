import React from "react";
import Link from "next/link";
import { MisteriusLogo } from "@/components/brand/MisteriusLogo";
import { FourPointStar } from "@/components/brand/FourPointStar";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#2B1445] text-[#DDCCF2]">
      <div className="pointer-events-none absolute right-8 top-8 opacity-40">
        <FourPointStar size={26} variant="outlined" color="#E39BD0" />
      </div>

      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:items-center">
          <div>
            <MisteriusLogo variant="horizontal" theme="dark" />
            <p className="mt-4 max-w-xs font-sans text-xs font-light leading-relaxed text-[#DDCCF2]/80">
              Lingerie delicada, com um segredo bom de guardar. Rendas, tules e
              conforto de verdade.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-xs">
            <span className="label-spaced text-[10px] text-[#E39BD0]">
              Navegação
            </span>
            <Link href="/#catalogo" className="hover:text-[#F4EEFB] transition-colors">
              Vitrine de peças
            </Link>
            <Link href="/#essencia" className="hover:text-[#F4EEFB] transition-colors">
              Nossa essência
            </Link>
            <Link href="/conta" className="hover:text-[#F4EEFB] transition-colors">
              Acompanhar pedidos
            </Link>
          </div>

          <div className="flex flex-col gap-2 text-xs md:text-right">
            <span className="label-spaced text-[10px] text-[#E39BD0]">
              Atendimento cúmplice
            </span>
            <p className="font-serif italic text-lg text-[#F4EEFB]">
              &ldquo;O que fica entre você e você.&rdquo;
            </p>
            <p className="text-[11px] text-[#DDCCF2]/60">
              © {new Date().getFullYear()} Misterius Lingerie. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
