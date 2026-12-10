"use client";

import React from "react";
import { ArchFrame } from "@/components/brand/ArchFrame";
import { FourPointStar } from "@/components/brand/FourPointStar";
import { formatBRL } from "@/lib/utils";
import type { Product } from "@/types/database";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const hasPromo =
    product.promo_price !== null &&
    product.promo_price > 0 &&
    product.promo_price < product.price;
  const activePrice = hasPromo ? product.promo_price! : product.price;

  return (
    <article className="group flex flex-col rounded-3xl border border-[#DDCCF2] bg-white/55 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#6A2FA0]/45 hover:bg-white/85 hover:shadow-lg hover:shadow-[#6A2FA0]/5">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative block w-full text-left focus:outline-none"
      >
        <ArchFrame imageUrl={product.image_url} alt={product.name} />

        {/* Badges sutis no canto (nunca sobre o centro do produto) */}
        {product.featured && product.in_stock && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#2B1445]/90 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-[#E39BD0]">
            <FourPointStar size={9} variant="filled" color="#E39BD0" />
            Destaque
          </span>
        )}
        {!product.in_stock && (
          <span className="absolute inset-x-4 bottom-4 rounded-full bg-[#2B1445]/85 py-1.5 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[#F4EEFB]">
            Esgotado
          </span>
        )}
      </button>

      <div className="mt-4 flex flex-1 flex-col justify-between px-1">
        <div>
          <span className="label-spaced text-[9px] text-[#6A2FA0]">
            {product.category}
          </span>
          <h3
            onClick={() => onSelect(product)}
            className="mt-1 cursor-pointer font-serif text-xl font-medium leading-snug text-[#2B1445] transition-colors group-hover:text-[#6A2FA0]"
          >
            {product.name}
          </h3>
          {product.description && (
            <p className="mt-1.5 line-clamp-2 font-sans text-xs font-light leading-relaxed text-[#2B1445]/75">
              {product.description}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-[#DDCCF2]/70 flex items-end justify-between gap-2">
          <div>
            {hasPromo && (
              <span className="block font-sans text-[11px] text-[#2B1445]/45 line-through">
                {formatBRL(product.price)}
              </span>
            )}
            <span className="font-serif text-xl font-semibold text-[#2B1445]">
              {formatBRL(activePrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={!product.in_stock}
            onClick={() => onSelect(product)}
            className="rounded-full bg-[#6A2FA0] px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#F4EEFB] transition-colors hover:bg-[#2B1445] disabled:cursor-not-allowed disabled:bg-[#DDCCF2] disabled:text-[#2B1445]/45"
          >
            {product.in_stock ? "Eu quero" : "Indisponível"}
          </button>
        </div>
      </div>
    </article>
  );
}
