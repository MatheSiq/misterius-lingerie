"use client";

import React, { useMemo, useState } from "react";
import { Header } from "./Header";
import { HeroBanner } from "./HeroBanner";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { FourPointStar, StarConstellation } from "@/components/brand/FourPointStar";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SIZES,
  type Product,
} from "@/types/database";

interface StorefrontClientProps {
  initialProducts: Product[];
  userEmail?: string | null;
  isAdmin?: boolean;
  isDemoMode?: boolean;
}

export function StorefrontClient({
  initialProducts,
  userEmail,
  isAdmin = false,
  isDemoMode = false,
}: StorefrontClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [selectedSize, setSelectedSize] = useState<string>("Todos");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todas" || product.category === selectedCategory;
      const matchesSize =
        selectedSize === "Todos" || product.sizes.includes(selectedSize);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.description ?? "").toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSize && matchesSearch;
    });
  }, [initialProducts, selectedCategory, selectedSize, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4EEFB]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectCategory={setSelectedCategory}
        userEmail={userEmail}
        isAdmin={isAdmin}
      />

      {isDemoMode && (
        <div className="border-b border-[#DDCCF2] bg-[#DDCCF2]/60 px-4 py-2 text-center text-[11px] text-[#2B1445]">
          Modo vitrine demonstrativa — configure as variáveis do Supabase em{" "}
          <code className="font-medium">.env.local</code> para conectar ao seu
          banco de dados.
        </div>
      )}

      <main className="flex-1">
        <HeroBanner />

        {/* Seção Nossa Essência (baseada na página 2 do Manual de Marca) */}
        <section
          id="essencia"
          className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="label-spaced text-[10px] text-[#6A2FA0]">
                Quem somos
              </span>
              <h2 className="mt-2 font-serif text-4xl font-normal text-[#2B1445]">
                Nossa <em className="italic text-[#6A2FA0]">essência</em>
              </h2>
            </div>
            <p className="max-w-md font-sans text-xs font-light leading-relaxed text-[#2B1445]/80 sm:text-sm">
              Fazer cada mulher se sentir desejada por si mesma: lingerie
              delicada, com um segredo bom de guardar.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                label: "Segredo",
                title: "O que fica entre você e você",
                desc: "Peças que a gente usa por dentro e sente por fora.",
              },
              {
                label: "Delicadeza",
                title: "Rendas, tules e toque suave",
                desc: "Cuidado nos detalhes, conforto de verdade.",
              },
              {
                label: "Brilho",
                title: "Sensual com faísca",
                desc: "Romântica e divertida, com um brilho de estrela.",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="relative overflow-hidden rounded-3xl bg-[#DDCCF2]/70 p-7"
              >
                <FourPointStar
                  size={14}
                  variant="outlined"
                  color="#6A2FA0"
                  className="absolute right-5 top-5 opacity-70"
                />
                <span className="label-spaced text-[10px] text-[#6A2FA0]">
                  {item.label}
                </span>
                <h3 className="mt-2 font-serif text-2xl font-normal text-[#2B1445]">
                  {item.title}
                </h3>
                <p className="mt-2 font-sans text-xs font-light leading-relaxed text-[#2B1445]/80">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Catálogo de Produtos */}
        <section
          id="catalogo"
          className="relative mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8"
        >
          <StarConstellation
            theme="light"
            className="pointer-events-none absolute right-4 -top-6 opacity-25 hidden lg:block"
          />

          <div className="flex flex-col gap-6 border-b border-[#DDCCF2] pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="label-spaced text-[10px] text-[#6A2FA0]">
                Vitrine
              </span>
              <h2 className="mt-1.5 font-serif text-4xl font-normal text-[#2B1445]">
                Peças com <em className="italic text-[#6A2FA0]">brilho</em>
              </h2>
            </div>

            {/* Filtros */}
            <div className="flex flex-col gap-3 sm:items-end">
              {/* Filtro de Categoria */}
              <div className="flex flex-wrap gap-2">
                {["Todas", ...PRODUCT_CATEGORIES].map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-4 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.15em] transition-all ${
                        active
                          ? "bg-[#6A2FA0] text-[#F4EEFB] shadow-sm"
                          : "border border-[#DDCCF2] bg-white/70 text-[#2B1445] hover:border-[#6A2FA0]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Filtro de Tamanho */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-sans text-[10px] uppercase tracking-[0.2em] text-[#2B1445]/60">
                  Tamanho:
                </span>
                {["Todos", ...PRODUCT_SIZES].map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-full px-3 py-1 font-sans text-[11px] transition-all ${
                        active
                          ? "bg-[#2B1445] text-[#F4EEFB]"
                          : "bg-[#DDCCF2]/60 text-[#2B1445] hover:bg-[#DDCCF2]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Grid de Produtos */}
          {filteredProducts.length === 0 ? (
            <div className="my-16 rounded-3xl border border-[#DDCCF2] bg-white/60 px-6 py-16 text-center">
              <FourPointStar
                size={28}
                variant="outlined"
                color="#6A2FA0"
                className="mx-auto"
              />
              <h3 className="mt-4 font-serif italic text-2xl text-[#2B1445]">
                Nenhuma peça encontrada com esse filtro
              </h3>
              <p className="mt-2 text-xs text-[#2B1445]/70">
                Que tal limpar os filtros para descobrir outros segredinhos?
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Todas");
                  setSelectedSize("Todos");
                  setSearchQuery("");
                }}
                className="mt-5 rounded-full bg-[#6A2FA0] px-6 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F4EEFB]"
              >
                Ver todas as peças
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setActiveProduct}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
      <CartDrawer />
    </div>
  );
}
