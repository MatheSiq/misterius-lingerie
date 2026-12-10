import React from "react";
import { FourPointStar, StarConstellation } from "@/components/brand/FourPointStar";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-[#2B1445] text-[#F4EEFB]">
      {/* Constelações nos cantos (nunca sobre o texto central) */}
      <StarConstellation
        theme="dark"
        className="absolute -right-4 top-4 opacity-90 sm:right-10 sm:top-8"
      />
      <div className="pointer-events-none absolute bottom-6 left-6 hidden sm:block opacity-75">
        <FourPointStar size={28} variant="outlined" color="#E39BD0" />
      </div>
      <div className="pointer-events-none absolute top-10 left-12 hidden md:block opacity-60">
        <FourPointStar size={14} variant="filled" color="#DDCCF2" />
      </div>
      <div className="pointer-events-none absolute bottom-10 right-16 hidden md:block opacity-70">
        <FourPointStar size={16} variant="filled" color="#E39BD0" />
      </div>

      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 py-20 text-center sm:py-28">
        <span className="label-spaced text-[11px] text-[#E39BD0]">
          Lingerie romântica · com brilho de estrela
        </span>

        <h1 className="mt-5 max-w-3xl font-serif text-4xl font-normal leading-[1.15] text-[#F4EEFB] sm:text-5xl md:text-6xl">
          Um <em className="italic text-[#E39BD0]">segredinho</em> pra usar por
          baixo, uma faísca pra sentir por fora.
        </h1>

        <p className="mt-6 max-w-xl font-sans text-sm font-light leading-relaxed text-[#DDCCF2] sm:text-base">
          Rendas, tules e toque suave pensados para fazer você se sentir
          desejada por si mesma. Hoje é dia de se sentir bem.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#catalogo"
            className="inline-flex items-center gap-2.5 rounded-full bg-[#6A2FA0] px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.22em] text-[#F4EEFB] shadow-lg shadow-black/20 transition-all hover:bg-[#E39BD0] hover:text-[#2B1445]"
          >
            <FourPointStar size={14} variant="filled" color="currentColor" />
            Descobrir a coleção
          </a>
          <a
            href="#essencia"
            className="inline-flex items-center rounded-full border border-[#DDCCF2]/40 px-6 py-3.5 font-sans text-xs font-normal uppercase tracking-[0.2em] text-[#DDCCF2] transition-colors hover:border-[#E39BD0] hover:text-[#F4EEFB]"
          >
            Nossa essência
          </a>
        </div>
      </div>
    </section>
  );
}
