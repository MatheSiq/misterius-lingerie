"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import {
  Package,
  FileSpreadsheet,
  CreditCard,
  ArrowLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MisteriusLogo } from "@/components/brand/MisteriusLogo";
import { ProductManager } from "./ProductManager";
import { SpreadsheetManager } from "./SpreadsheetManager";
import { GatewaySettings } from "./GatewaySettings";
import type { Product } from "@/types/database";

interface AdminDashboardClientProps {
  initialProducts: Product[];
  adminEmail: string;
}

export function AdminDashboardClient({
  initialProducts,
  adminEmail,
}: AdminDashboardClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeTab, setActiveTab] = useState<
    "products" | "spreadsheets" | "gateway"
  >("products");

  const refreshProducts = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) {
      setProducts(data as Product[]);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F4EEFB]">
      {/* Header Admin */}
      <header className="border-b border-[#DDCCF2] bg-[#2B1445] text-[#F4EEFB]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <MisteriusLogo variant="horizontal" theme="dark" />
            <span className="hidden sm:inline-block rounded-full border border-[#E39BD0]/40 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#E39BD0]">
              Painel Administrativo
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="hidden md:inline text-[#DDCCF2]/80">
              {adminEmail}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDCCF2]/30 px-4 py-2 text-[11px] uppercase tracking-[0.15em] text-[#F4EEFB] hover:border-[#E39BD0] hover:text-[#E39BD0]"
            >
              <ArrowLeft size={14} />
              Ver loja
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Abas */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-[#DDCCF2] pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition-all ${
              activeTab === "products"
                ? "bg-[#6A2FA0] text-[#F4EEFB] shadow-sm"
                : "bg-white/70 text-[#2B1445] hover:bg-[#DDCCF2]/60"
            }`}
          >
            <Package size={15} />
            Produtos ({products.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("spreadsheets")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition-all ${
              activeTab === "spreadsheets"
                ? "bg-[#6A2FA0] text-[#F4EEFB] shadow-sm"
                : "bg-white/70 text-[#2B1445] hover:bg-[#DDCCF2]/60"
            }`}
          >
            <FileSpreadsheet size={15} />
            Planilhas (.xlsx / .csv)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("gateway")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition-all ${
              activeTab === "gateway"
                ? "bg-[#6A2FA0] text-[#F4EEFB] shadow-sm"
                : "bg-white/70 text-[#2B1445] hover:bg-[#DDCCF2]/60"
            }`}
          >
            <CreditCard size={15} />
            Gateway de Pagamento
          </button>
        </div>

        {/* Conteúdo da Aba */}
        {activeTab === "products" && (
          <ProductManager products={products} onRefresh={refreshProducts} />
        )}
        {activeTab === "spreadsheets" && (
          <SpreadsheetManager products={products} onRefresh={refreshProducts} />
        )}
        {activeTab === "gateway" && <GatewaySettings />}
      </main>
    </div>
  );
}
