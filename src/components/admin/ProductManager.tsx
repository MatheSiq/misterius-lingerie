"use client";

import React, { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Upload,
  Check,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ArchFrame } from "@/components/brand/ArchFrame";
import { formatBRL, slugify } from "@/lib/utils";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SIZES,
  type Product,
  type ProductCategory,
} from "@/types/database";

interface ProductManagerProps {
  products: Product[];
  onRefresh: () => Promise<void>;
}

const emptyForm = {
  id: "",
  sku: "",
  name: "",
  slug: "",
  description: "",
  price: "",
  promo_price: "",
  category: "Conjuntos" as ProductCategory,
  sizes: ["P", "M", "G"] as string[],
  image_url: "",
  in_stock: true,
  featured: false,
};

export function ProductManager({ products, onRefresh }: ProductManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setForm({
      id: product.id,
      sku: product.sku,
      name: product.name,
      slug: product.slug,
      description: product.description ?? "",
      price: String(product.price),
      promo_price: product.promo_price ? String(product.promo_price) : "",
      category: product.category,
      sizes: product.sizes ?? ["P", "M", "G"],
      image_url: product.image_url ?? "",
      in_stock: product.in_stock,
      featured: product.featured,
    });
    setError(null);
    setFormOpen(true);
  };

  const toggleSize = (size: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${slugify(form.name || "peca")}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("produtos")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("produtos")
        .getPublicUrl(fileName);

      setForm((prev) => ({ ...prev, image_url: publicUrlData.publicUrl }));
    } catch (err) {
      setError(
        err instanceof Error
          ? `Erro no upload: ${err.message}`
          : "Não foi possível enviar a imagem."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        description: form.description.trim() || null,
        price: Number(form.price),
        promo_price: form.promo_price ? Number(form.promo_price) : null,
        category: form.category,
        sizes: form.sizes.length > 0 ? form.sizes : ["Único"],
        image_url: form.image_url.trim() || null,
        in_stock: form.in_stock,
        featured: form.featured,
        updated_at: new Date().toISOString(),
      };

      if (form.id) {
        const { error: updateErr } = await supabase
          .from("products")
          .update(payload)
          .eq("id", form.id);
        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await supabase
          .from("products")
          .insert(payload);
        if (insertErr) throw insertErr;
      }

      await onRefresh();
      setFormOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao salvar produto."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    const supabase = createClient();
    await supabase
      .from("products")
      .update({ in_stock: !product.in_stock })
      .eq("id", product.id);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("products").delete().eq("id", id);
    setConfirmDeleteId(null);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Barra superior */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6A2FA0]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, SKU ou categoria..."
            className="w-full rounded-full border border-[#DDCCF2] bg-white py-2.5 pl-10 pr-4 text-xs text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#6A2FA0] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F4EEFB] hover:bg-[#2B1445]"
        >
          <Plus size={16} />
          Novo produto
        </button>
      </div>

      {/* Modal / Formulário de Produto */}
      {formOpen && (
        <div className="rounded-3xl border border-[#6A2FA0]/30 bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between border-b border-[#DDCCF2] pb-4">
            <h3 className="font-serif text-2xl text-[#2B1445]">
              {form.id ? "Editar peça" : "Cadastrar nova peça"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1.5 text-[#2B1445]/60 hover:bg-[#DDCCF2]"
            >
              <X size={18} />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSave}
            className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3"
          >
            {/* Preview e upload */}
            <div className="flex flex-col items-center gap-4">
              <div className="w-44">
                <ArchFrame
                  imageUrl={form.image_url || null}
                  alt={form.name || "Preview"}
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#6A2FA0] px-4 py-2 text-xs font-medium text-[#6A2FA0] hover:bg-[#DDCCF2]/40">
                <Upload size={14} />
                {uploading ? "Enviando..." : "Enviar foto (Storage)"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <input
                type="url"
                value={form.image_url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, image_url: e.target.value }))
                }
                placeholder="Ou cole a URL da imagem"
                className="w-full rounded-xl border border-[#DDCCF2] bg-[#F4EEFB]/50 px-3 py-2 text-xs text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
              />
            </div>

            {/* Campos principais */}
            <div className="space-y-4 lg:col-span-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    Nome da peça *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setForm((p) => ({
                        ...p,
                        name,
                        slug: p.id ? p.slug : slugify(name),
                      }));
                    }}
                    className="mt-1 w-full rounded-xl border border-[#DDCCF2] px-3.5 py-2 text-sm focus:border-[#6A2FA0] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    SKU (único) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, sku: e.target.value }))
                    }
                    placeholder="MIS-CONJ-001"
                    className="mt-1 w-full rounded-xl border border-[#DDCCF2] px-3.5 py-2 text-sm focus:border-[#6A2FA0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    Slug automático
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, slug: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDCCF2] bg-[#F4EEFB]/40 px-3.5 py-2 text-xs focus:border-[#6A2FA0] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    Categoria *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        category: e.target.value as ProductCategory,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDCCF2] bg-white px-3.5 py-2 text-sm focus:border-[#6A2FA0] focus:outline-none"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, price: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDCCF2] px-3.5 py-2 text-sm focus:border-[#6A2FA0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    Preço promocional (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.promo_price}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, promo_price: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDCCF2] px-3.5 py-2 text-sm focus:border-[#6A2FA0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="label-spaced text-[10px] text-[#2B1445]/80">
                  Descrição (tom cúmplice e delicado)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#DDCCF2] px-3.5 py-2 text-sm focus:border-[#6A2FA0] focus:outline-none"
                />
              </div>

              <div>
                <span className="label-spaced text-[10px] text-[#2B1445]/80">
                  Tamanhos disponíveis
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRODUCT_SIZES.map((size) => {
                    const active = form.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                          active
                            ? "border-[#6A2FA0] bg-[#6A2FA0] text-white"
                            : "border-[#DDCCF2] bg-white text-[#2B1445]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#2B1445]">
                  <input
                    type="checkbox"
                    checked={form.in_stock}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, in_stock: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#6A2FA0]"
                  />
                  Em estoque (disponível na vitrine)
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#2B1445]">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, featured: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#6A2FA0]"
                  />
                  Peça em destaque
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#DDCCF2]">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-full border border-[#DDCCF2] px-5 py-2.5 text-xs text-[#2B1445]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#6A2FA0] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F4EEFB] hover:bg-[#2B1445] disabled:opacity-60"
                >
                  <Check size={15} />
                  {saving ? "Salvando..." : "Salvar produto"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Listagem de Produtos */}
      <div className="overflow-hidden rounded-3xl border border-[#DDCCF2] bg-white/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DDCCF2] bg-[#DDCCF2]/45 text-[10px] uppercase tracking-[0.18em] text-[#2B1445]">
              <tr>
                <th className="px-4 py-3.5">Peça</th>
                <th className="px-4 py-3.5">SKU</th>
                <th className="px-4 py-3.5">Categoria</th>
                <th className="px-4 py-3.5">Preço</th>
                <th className="px-4 py-3.5">Estoque</th>
                <th className="px-4 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDCCF2]/60">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#F4EEFB]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-10 shrink-0 overflow-hidden rounded-t-full border border-[#6A2FA0]/60 bg-[#DDCCF2]/40">
                        {product.image_url && (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-serif text-base font-medium text-[#2B1445]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-[#2B1445]/55">
                          Tamanhos: {product.sizes.join(", ")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#2B1445]/75">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3">
                    {product.promo_price ? (
                      <div>
                        <span className="font-semibold text-[#6A2FA0]">
                          {formatBRL(product.promo_price)}
                        </span>
                        <span className="ml-1.5 line-through text-[#2B1445]/45">
                          {formatBRL(product.price)}
                        </span>
                      </div>
                    ) : (
                      <span className="font-medium">
                        {formatBRL(product.price)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStock(product)}
                      className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${
                        product.in_stock
                          ? "bg-[#DDCCF2] text-[#2B1445]"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.in_stock ? "Em estoque" : "Esgotado"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="rounded-full p-2 text-[#6A2FA0] hover:bg-[#DDCCF2]/60"
                        title="Editar"
                      >
                        <Pencil size={15} />
                      </button>

                      {confirmDeleteId === product.id ? (
                        <div className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-1">
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id)}
                            className="text-[10px] font-semibold text-red-700 hover:underline"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[10px] text-[#2B1445]/60"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="rounded-full p-2 text-[#2B1445]/50 hover:bg-red-50 hover:text-red-600"
                          title="Excluir"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-[#2B1445]/60"
                  >
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
