"use client";

import React, { useState } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Copy,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ArchFrame } from "@/components/brand/ArchFrame";
import { FourPointStar } from "@/components/brand/FourPointStar";
import { formatBRL } from "@/lib/utils";

interface CheckoutResult {
  orderId: string;
  gateway: string;
  paymentUrl?: string;
  pixKey?: string;
  whatsappUrl?: string;
  message: string;
}

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
  } = useCart();

  const [step, setStep] = useState<"bag" | "checkout" | "success">("bag");
  const [cep, setCep] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"retirada" | "pac" | "sedex">("retirada");
  const [shippingCalculated, setShippingCalculated] = useState(false);

  // Dados da cliente no checkout
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutResult, setCheckoutResult] = useState<CheckoutResult | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  if (!isOpen) return null;

  const shippingCost =
    shippingMethod === "retirada" ? 0 : shippingMethod === "pac" ? 18.9 : 32.9;
  const total = subtotal + shippingCost;

  const handleCalculateCep = (e: React.FormEvent) => {
    e.preventDefault();
    if (cep.replace(/\D/g, "").length >= 8) {
      setShippingCalculated(true);
      if (shippingMethod === "retirada") {
        setShippingMethod("pac");
      }
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingMethod,
          shippingCep: cep,
          shippingAddress: customerAddress,
          shippingCost,
          items: items.map((item) => ({
            product_id: item.product.id,
            sku: item.product.sku,
            name: item.product.name,
            size: item.size,
            quantity: item.quantity,
            unit_price: item.product.promo_price ?? item.product.price,
            image_url: item.product.image_url,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível finalizar o pedido.");
      }

      setCheckoutResult(data);
      setStep("success");
      clearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao processar o pedido."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === "success") {
      setStep("bag");
      setCheckoutResult(null);
    }
    closeCart();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#2B1445]/55 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F4EEFB] shadow-2xl">
        {/* Cabeçalho da Sacola */}
        <div className="flex items-center justify-between border-b border-[#DDCCF2] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <FourPointStar size={16} variant="filled" color="#6A2FA0" />
            <h2 className="font-serif text-2xl font-normal text-[#2B1445]">
              {step === "bag" && "Sua sacola"}
              {step === "checkout" && "Finalizar pedido"}
              {step === "success" && "Pedido registrado"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 text-[#2B1445] hover:bg-[#DDCCF2]/70"
            aria-label="Fechar sacola"
          >
            <X size={20} />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === "success" && checkoutResult ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DDCCF2] text-[#6A2FA0]">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="mt-4 font-serif italic text-2xl text-[#2B1445]">
                Um segredinho a caminho
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#2B1445]/80">
                {checkoutResult.message}
              </p>
              <p className="mt-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-[#6A2FA0]">
                Pedido #{checkoutResult.orderId.slice(0, 8)}
              </p>

              {checkoutResult.pixKey && (
                <div className="mt-6 w-full rounded-2xl border border-[#DDCCF2] bg-white/80 p-4 text-left">
                  <span className="label-spaced text-[10px] text-[#6A2FA0]">
                    Chave Pix
                  </span>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <code className="break-all text-xs font-medium text-[#2B1445]">
                      {checkoutResult.pixKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(checkoutResult.pixKey!);
                        setCopiedPix(true);
                        setTimeout(() => setCopiedPix(false), 2000);
                      }}
                      className="shrink-0 rounded-full bg-[#DDCCF2] px-3 py-1 text-[10px] font-medium text-[#2B1445] hover:bg-[#6A2FA0] hover:text-white"
                    >
                      {copiedPix ? "Copiado!" : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              )}

              {checkoutResult.paymentUrl && (
                <a
                  href={checkoutResult.paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6A2FA0] py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F4EEFB] hover:bg-[#2B1445]"
                >
                  Pagar agora
                  <ExternalLink size={14} />
                </a>
              )}

              {checkoutResult.whatsappUrl && (
                <a
                  href={checkoutResult.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#6A2FA0] bg-white py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#6A2FA0] hover:bg-[#DDCCF2]/40"
                >
                  Enviar comprovante no WhatsApp
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#DDCCF2]/60 text-[#6A2FA0]">
                <ShoppingBag size={28} strokeWidth={1.5} />
              </div>
              <p className="mt-4 font-serif italic text-2xl text-[#2B1445]">
                Sua sacola está vazia
              </p>
              <p className="mt-2 max-w-xs text-xs font-light leading-relaxed text-[#2B1445]/70">
                Escolha uma peça especial para guardar entre você e você.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 rounded-full bg-[#6A2FA0] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#F4EEFB] hover:bg-[#2B1445]"
              >
                Explorar vitrine
              </button>
            </div>
          ) : step === "bag" ? (
            <div className="space-y-5">
              {items.map((item) => {
                const unitPrice =
                  item.product.promo_price ?? item.product.price;
                return (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex gap-4 rounded-2xl border border-[#DDCCF2] bg-white/65 p-3"
                  >
                    <div className="w-16 shrink-0">
                      <ArchFrame
                        imageUrl={item.product.image_url}
                        alt={item.product.name}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-serif text-base font-medium text-[#2B1445]">
                            {item.product.name}
                          </h4>
                          <span className="text-[11px] text-[#6A2FA0]">
                            Tamanho: {item.size}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.product.id, item.size)
                          }
                          className="text-[#2B1445]/40 hover:text-red-600"
                          aria-label="Remover item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#DDCCF2] bg-[#F4EEFB]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            className="p-1.5 text-[#2B1445] hover:text-[#6A2FA0]"
                            aria-label="Diminuir"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-2.5 text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            className="p-1.5 text-[#2B1445] hover:text-[#6A2FA0]"
                            aria-label="Aumentar"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <span className="font-serif text-base font-semibold text-[#2B1445]">
                          {formatBRL(unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Cálculo de frete / retirada */}
              <div className="rounded-2xl border border-[#DDCCF2] bg-white/60 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#2B1445]">
                  <Truck size={15} className="text-[#6A2FA0]" />
                  <span>Entrega ou retirada</span>
                </div>

                <form onSubmit={handleCalculateCep} className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={cep}
                    onChange={(e) => setCep(e.target.value)}
                    placeholder="Digite seu CEP (ex: 01310-100)"
                    maxLength={9}
                    className="flex-1 rounded-full border border-[#DDCCF2] bg-white px-3.5 py-2 text-xs text-[#2B1445] placeholder-[#2B1445]/40 focus:border-[#6A2FA0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#DDCCF2] px-4 py-2 text-[11px] font-medium text-[#2B1445] hover:bg-[#6A2FA0] hover:text-white"
                  >
                    Calcular
                  </button>
                </form>

                <div className="mt-3 space-y-2 text-xs">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DDCCF2]/80 bg-white/70 px-3 py-2">
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === "retirada"}
                        onChange={() => setShippingMethod("retirada")}
                        className="accent-[#6A2FA0]"
                      />
                      Retirar no ateliê
                    </span>
                    <span className="font-medium text-[#6A2FA0]">Grátis</span>
                  </label>

                  {shippingCalculated && (
                    <>
                      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DDCCF2]/80 bg-white/70 px-3 py-2">
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="shipping"
                            checked={shippingMethod === "pac"}
                            onChange={() => setShippingMethod("pac")}
                            className="accent-[#6A2FA0]"
                          />
                          Correios PAC (5–8 dias úteis)
                        </span>
                        <span className="font-medium">{formatBRL(18.9)}</span>
                      </label>
                      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DDCCF2]/80 bg-white/70 px-3 py-2">
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="shipping"
                            checked={shippingMethod === "sedex"}
                            onChange={() => setShippingMethod("sedex")}
                            className="accent-[#6A2FA0]"
                          />
                          Correios Sedex (2–3 dias úteis)
                        </span>
                        <span className="font-medium">{formatBRL(32.9)}</span>
                      </label>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Formulário de Checkout */
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep("bag")}
                className="text-xs font-medium text-[#6A2FA0] hover:underline"
              >
                ← Voltar para a sacola
              </button>

              {errorMsg && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="label-spaced text-[10px] text-[#2B1445]/80">
                  Nome completo
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Como prefere ser chamada"
                  className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="label-spaced text-[10px] text-[#2B1445]/80">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="label-spaced text-[10px] text-[#2B1445]/80">
                  WhatsApp / Telefone
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
                />
              </div>

              {shippingMethod !== "retirada" && (
                <div>
                  <label className="label-spaced text-[10px] text-[#2B1445]/80">
                    Endereço completo para entrega
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Rua, número, complemento, bairro e cidade"
                    className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
                  />
                </div>
              )}
            </form>
          )}
        </div>

        {/* Rodapé da Sacola */}
        {items.length > 0 && step !== "success" && (
          <div className="border-t border-[#DDCCF2] bg-white/80 px-6 py-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#2B1445]/75">
                <span>Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#2B1445]/75">
                <span>Entrega</span>
                <span>
                  {shippingCost === 0 ? "Grátis" : formatBRL(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DDCCF2] font-serif text-xl font-semibold text-[#2B1445]">
                <span>Total</span>
                <span>{formatBRL(total)}</span>
              </div>
            </div>

            {step === "bag" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#6A2FA0] py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-[#F4EEFB] transition-colors hover:bg-[#2B1445]"
              >
                Continuar pedido
                <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#6A2FA0] py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-[#F4EEFB] transition-colors hover:bg-[#2B1445] disabled:opacity-60"
              >
                {submitting ? "Processando..." : "Confirmar e pagar"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
