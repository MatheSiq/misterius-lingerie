"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MisteriusLogo } from "@/components/brand/MisteriusLogo";
import { FourPointStar } from "@/components/brand/FourPointStar";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/conta";

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "login") {
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });
        if (signInError) throw signInError;

        if (data.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("is_admin")
            .eq("id", data.user.id)
            .single();

          if (profile?.is_admin && redirectTo === "/conta") {
            router.push("/admin");
          } else {
            router.push(redirectTo);
          }
          router.refresh();
        }
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });
        if (signUpError) throw signUpError;

        setSuccessMsg(
          "Conta criada com sucesso! Se a confirmação por e-mail estiver ativa, verifique sua caixa de entrada."
        );
        setMode("login");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível autenticar. Confira seus dados."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#2B1445] px-4 py-12">
      <div className="pointer-events-none absolute left-8 top-8 opacity-60">
        <FourPointStar size={26} variant="outlined" color="#E39BD0" />
      </div>
      <div className="pointer-events-none absolute bottom-8 right-8 opacity-60">
        <FourPointStar size={32} variant="filled" color="#E39BD0" />
      </div>

      <Link href="/" className="mb-8">
        <MisteriusLogo variant="vertical" theme="dark" />
      </Link>

      <div className="w-full max-w-md rounded-3xl border border-[#DDCCF2]/40 bg-[#F4EEFB] p-8 shadow-2xl">
        <div className="flex rounded-full bg-[#DDCCF2]/50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all ${
              mode === "login"
                ? "bg-[#6A2FA0] text-[#F4EEFB]"
                : "text-[#2B1445]/70"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all ${
              mode === "signup"
                ? "bg-[#6A2FA0] text-[#F4EEFB]"
                : "text-[#2B1445]/70"
            }`}
          >
            Criar conta
          </button>
        </div>

        <h1 className="mt-6 text-center font-serif italic text-3xl text-[#2B1445]">
          {mode === "login"
            ? "Que bom ter você aqui"
            : "Um segredinho só seu"}
        </h1>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-xl border border-[#6A2FA0]/30 bg-[#DDCCF2]/50 p-3 text-xs text-[#2B1445]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="label-spaced text-[10px] text-[#2B1445]/80">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Seu nome"
                className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="label-spaced text-[10px] text-[#2B1445]/80">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
            />
          </div>

          <div>
            <label className="label-spaced text-[10px] text-[#2B1445]/80">
              Senha
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="mt-1.5 w-full rounded-xl border border-[#DDCCF2] bg-white px-4 py-2.5 text-sm text-[#2B1445] focus:border-[#6A2FA0] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-[#6A2FA0] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F4EEFB] transition-colors hover:bg-[#2B1445] disabled:opacity-60"
          >
            {loading
              ? "Aguarde..."
              : mode === "login"
                ? "Entrar na minha conta"
                : "Criar minha conta"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-[#6A2FA0] hover:underline"
          >
            ← Voltar para a vitrine
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EEFB]" />}>
      <LoginForm />
    </Suspense>
  );
}
