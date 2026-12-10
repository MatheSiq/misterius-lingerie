"use client";

import React, { useState, useEffect } from "react";
import { X, ShoppingBag, Check } from "lucide-react";
import { ArchFrame } from "@/components/brand/ArchFrame";
import { FourPointStar } from "@/components/brand/FourPointStar";
import { useCart } from "@/context/CartContext";
import { formatBRL } from "@/lib/utils";
import type { Product } from "@/types/database";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? "Único");
      setAddedFeedback(false);
    }
  }, [product]);

  if (!product) return null;

  const hasPromo =
    product.promo_price !== null &&
    product.promo_price > 0 &&
    product.promo_price < product.price;
  const activePrice = hasPromo ? product.promo_price! : product.price;

  const handleAdd = () => {
    if (!selectedSize || !product.in_stock) return;
    addItem(product, selectedSize, 1);
    setAddedFeedback(true);
    setTimeout(() => {
      onClose();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1445]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl border border-[#DDCCF2] bg-[#F4EEFB] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2 text-[#2B1445] transition-colors hover:bg-[#DDCCF2]"
          aria-label="Fechar detalhes"
        >
          <X size={18} />
        </button>

        {/* Foto em moldura de arco */}
        <div className="bg-[#DDCCF2]/35 p-6 sm:p-8 flex items-center justify-center">
          <div className="w-full max-w-[280px]">
            <ArchFrame imageUrl={product.image_url} alt={product.name} />
          </div>
        </div>

        {/* Detalhes e seleção */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2">
              <FourPointStar size={12} variant="filled" color="#6A2FA0" />
              <span className="label-spaced text-[10px] text-[#6A2FA0]">
                {product.category}
              </span>
            </div>

            <h2 className="mt-2 font-serif text-3xl font-normal leading-tight text-[#2B1445]">
              {product.name}
            </h2>

            <p className="mt-1 font-sans text-[11px] tracking-wider text-[#2B1445]/50">
              SKU: {product.sku}
            </p>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-[#2B1445]">
                {formatBRL(activePrice)}
              </span>
              {hasPromo && (
                <span className="font-sans text-sm text-[#2B1445]/45 line-through">
                  {formatBRL(product.price)}
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-4 font-sans text-sm font-light leading-relaxed text-[#2B1445]/85">
                {product.description}
              </p>
            )}

            {/* Seleção de tamanho */}
            <div className="mt-6">
              <span className="label-spaced text-[10px] text-[#2B1445]/80">
                Escolha o seu tamanho
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-11 rounded-full border px-3.5 py-2 font-sans text-xs font-medium transition-all ${
                        active
                          ? "border-[#6A2FA0] bg-[#6A2FA0] text-[#F4EEFB]"
                          : "border-[#DDCCF2] bg-white/70 text-[#2B1445] hover:border-[#6A2FA0]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <button
              type="button"
              disabled={!product.in_stock || !selectedSize}
              onClick={handleAdd}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6A2FA0] py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-[#F4EEFB] transition-all hover:bg-[#2B1445] disabled:cursor-not-allowed disabled:bg-[#DDCCF2] disabled:text-[#2B1445]/50"
            >
              {addedFeedback ? (
                <>
                  <Check size={16} />
                  Adicionado à sacola
                </>
              ) : product.in_stock ? (
                <>
                  <ShoppingBag size={16} />
                  Colocar na sacola
                </>
              ) : (
                "Peça esgotada no momento"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
