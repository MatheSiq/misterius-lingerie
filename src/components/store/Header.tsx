"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, ShoppingBag, User, ShieldCheck, Menu, X } from "lucide-react";
import { MisteriusLogo } from "@/components/brand/MisteriusLogo";
import { useCart } from "@/context/CartContext";
import { PRODUCT_CATEGORIES } from "@/types/database";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onSelectCategory?: (category: string) => void;
  userEmail?: string | null;
  isAdmin?: boolean;
}

export function Header({
  searchQuery = "",
  onSearchChange,
  onSelectCategory,
  userEmail,
  isAdmin = false,
}: HeaderProps) {
  const { totalItems, openCart } = useCart();
  const [showSearch, setShowSearch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryClick = (cat: string) => {
    setMobileMenuOpen(false);
    if (onSelectCategory) {
      onSelectCategory(cat);
      const el = document.getElementById("catalogo");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#6A2FA0]/35 bg-[#2B1445]/95 text-[#F4EEFB] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Menu mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="rounded-full p-2 text-[#F4EEFB] hover:bg-[#6A2FA0]/40 lg:hidden"
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Logo */}
        <Link href="/" className="shrink-0" aria-label="Misterius Lingerie e Sex Shop - Início">
          <MisteriusLogo variant="horizontal" theme="dark" />
        </Link>

        {/* Navegação Desktop */}
        <nav className="hidden lg:flex items-center gap-7">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryClick(cat)}
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#DDCCF2] transition-colors hover:text-[#E39BD0]"
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* Ações à direita */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Busca discreta */}
          {onSearchChange && (
            <div className="relative flex items-center">
              {showSearch ? (
                <div className="flex items-center rounded-full border border-[#E39BD0]/50 bg-[#2B1445] px-3 py-1.5">
                  <Search size={15} className="text-[#E39BD0]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Buscar peça..."
                    autoFocus
                    className="ml-2 w-28 sm:w-40 bg-transparent text-xs text-[#F4EEFB] placeholder-[#DDCCF2]/50 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange("");
                      setShowSearch(false);
                    }}
                    className="ml-1 text-[#DDCCF2]/60 hover:text-[#F4EEFB]"
                    aria-label="Fechar busca"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSearch(true)}
                  className="rounded-full p-2 text-[#F4EEFB] transition-colors hover:bg-[#6A2FA0]/40 hover:text-[#E39BD0]"
                  aria-label="Buscar produtos"
                >
                  <Search size={19} strokeWidth={1.7} />
                </button>
              )}
            </div>
          )}

          {/* Link Admin discreto se for admin */}
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E39BD0]/40 bg-[#6A2FA0]/40 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[#E39BD0] transition-colors hover:bg-[#E39BD0] hover:text-[#2B1445]"
            >
              <ShieldCheck size={14} />
              Admin
            </Link>
          )}

          {/* Login / Conta */}
          <Link
            href={userEmail ? "/conta" : "/login"}
            className="inline-flex items-center gap-1.5 rounded-full p-2 text-[#F4EEFB] transition-colors hover:bg-[#6A2FA0]/40 hover:text-[#E39BD0]"
            aria-label={userEmail ? "Minha conta" : "Entrar"}
            title={userEmail ? `Conectada como ${userEmail}` : "Entrar ou criar conta"}
          >
            <User size={19} strokeWidth={1.7} />
            <span className="hidden md:inline text-xs font-normal text-[#DDCCF2]">
              {userEmail ? "Minha conta" : "Entrar"}
            </span>
          </Link>

          {/* Sacola */}
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-[#6A2FA0] px-3.5 py-2 text-xs font-medium text-[#F4EEFB] shadow-sm transition-all hover:bg-[#E39BD0] hover:text-[#2B1445]"
            aria-label="Abrir sacola"
          >
            <ShoppingBag size={16} strokeWidth={1.8} />
            <span className="hidden sm:inline tracking-wide">Sacola</span>
            {totalItems > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E39BD0] px-1 text-[10px] font-semibold text-[#2B1445]">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-[#6A2FA0]/40 bg-[#2B1445] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className="text-left font-sans text-xs font-medium uppercase tracking-[0.22em] text-[#DDCCF2] hover:text-[#E39BD0] py-1.5"
              >
                {cat}
              </button>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2 pt-2 text-xs font-medium uppercase tracking-[0.2em] text-[#E39BD0]"
              >
                <ShieldCheck size={15} />
                Painel Administrativo
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
