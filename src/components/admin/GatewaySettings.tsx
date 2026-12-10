"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Lock, Save, CheckCircle2 } from "lucide-react";
import type { PaymentGateway } from "@/types/database";

export function GatewaySettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [activeGateway, setActiveGateway] =
    useState<PaymentGateway>("pix_whatsapp");
  const [publicKey, setPublicKey] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [pixKey, setPixKey] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          setActiveGateway(data.active_gateway || "pix_whatsapp");
          setPublicKey(data.public_key || "");
          setAccessToken(data.access_token || "");
          setPixKey(data.pix_key || "");
          setWhatsappNumber(data.whatsapp_number || "");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          active_gateway: activeGateway,
          public_key: publicKey,
          access_token: accessToken,
          pix_key: pixKey,
          whatsapp_number: whatsappNumber,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao salvar configurações.");
      }

      setFeedback({
        type: "success",
        text: "Credenciais salvas com segurança no servidor.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Erro ao salvar configurações.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-[#DDCCF2] bg-white/80 p-8 text-xs text-[#2B1445]/70">
        Carregando configurações de pagamento...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl rounded-3xl border border-[#DDCCF2] bg-white/85 p-6 sm:p-8 space-y-5"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#DDCCF2] pb-4">
        <div>
          <span className="label-spaced text-[10px] text-[#6A2FA0]">
            Pagamentos
          </span>
          <h3 className="mt-1 font-serif text-2xl text-[#2B1445]">
            Gateway de Pagamento &amp; Pix
          </h3>
          <p className="mt-1 text-xs text-[#2B1445]/70">
            Tokens secretos são protegidos por RLS e consumidos apenas no
            servidor durante o checkout.
          </p>
        </div>
        <Lock size={20} className="shrink-0 text-[#6A2FA0]" />
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl p-3.5 text-xs ${
            feedback.type === "success"
              ? "border border-[#6A2FA0]/30 bg-[#DDCCF2]/50 text-[#2B1445]"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <CheckCircle2 size={15} />
          {feedback.text}
        </div>
      )}

      <div>
        <label className="label-spaced text-[10px] text-[#2B1445]/80">
          Provedor ativo no checkout
        </label>
        <select
          value={activeGateway}
          onChange={(e) => setActiveGateway(e.target.value as PaymentGateway)}
          className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
        >
          <option value="pix_whatsapp">Pix Manual + WhatsApp</option>
          <option value="mercadopago">Mercado Pago</option>
          <option value="asaas">Asaas</option>
          <option value="pagbank">PagBank</option>
        </select>
      </div>

      <div>
        <label className="label-spaced text-[10px] text-[#2B1445]/80">
          Public Key
        </label>
        <input
          type="text"
          value={publicKey}
          onChange={(e) => setPublicKey(e.target.value)}
          placeholder="APP_USR-..."
          className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
        />
      </div>

      <div>
        <label className="label-spaced text-[10px] text-[#2B1445]/80">
          Access Token / Secret Key
        </label>
        <div className="relative mt-1.5">
          <input
            type={showToken ? "text" : "password"}
            value={accessToken}
            onChange={(e) => setAccessToken(e.target.value)}
            placeholder="Cole um novo Access Token para atualizar"
            className="w-full rounded-xl border border-[#DDCCF2] bg-white py-2.5 pl-4 pr-11 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowToken((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2B1445]/50 hover:text-[#6A2FA0]"
            aria-label="Mostrar ou ocultar token"
          >
            {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label-spaced text-[10px] text-[#2B1445]/80">
            Chave Pix
          </label>
          <input
            type="text"
            value={pixKey}
            onChange={(e) => setPixKey(e.target.value)}
            placeholder="E-mail, CNPJ ou chave aleatória"
            className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
          />
        </div>

        <div>
          <label className="label-spaced text-[10px] text-[#2B1445]/80">
            WhatsApp para pedidos (com DDI)
          </label>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="5511999999999"
            className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#6A2FA0] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F4EEFB] hover:bg-[#2B1445] disabled:opacity-60"
        >
          <Save size={15} />
          {saving ? "Salvando..." : "Salvar configurações"}
        </button>
      </div>
    </form>
  );
}
