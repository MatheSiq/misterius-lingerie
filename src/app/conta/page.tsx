import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { formatBRL } from "@/lib/utils";
import type { Order } from "@/types/database";
import { LogOut, Package, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ContaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/conta");
  }

  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single(),
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  async function signOutAction() {
    "use server";
    const client = await createClient();
    await client.auth.signOut();
    redirect("/");
  }

  const orderList = (orders ?? []) as Order[];

  return (
    <div className="flex min-h-screen flex-col bg-[#F4EEFB]">
      <Header
        userEmail={user.email ?? null}
        isAdmin={Boolean(profile?.is_admin)}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDCCF2] pb-6">
          <div>
            <span className="label-spaced text-[10px] text-[#6A2FA0]">
              Minha conta
            </span>
            <h1 className="mt-1 font-serif text-4xl font-normal text-[#2B1445]">
              Olá,{" "}
              <em className="italic text-[#6A2FA0]">
                {profile?.full_name || user.email}
              </em>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {profile?.is_admin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full bg-[#6A2FA0] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#F4EEFB] hover:bg-[#2B1445]"
              >
                <ShieldCheck size={15} />
                Painel Admin
              </Link>
            )}
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full border border-[#DDCCF2] bg-white px-5 py-2.5 text-xs font-medium text-[#2B1445] hover:border-[#6A2FA0]"
              >
                <LogOut size={14} />
                Sair
              </button>
            </form>
          </div>
        </div>

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-normal text-[#2B1445]">
            Seus pedidos
          </h2>

          {orderList.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-[#DDCCF2] bg-white/70 p-10 text-center">
              <Package size={28} className="mx-auto text-[#6A2FA0]" />
              <p className="mt-3 font-serif italic text-xl text-[#2B1445]">
                Você ainda não fez nenhum pedido
              </p>
              <Link
                href="/"
                className="mt-5 inline-block rounded-full bg-[#6A2FA0] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F4EEFB]"
              >
                Ir para a vitrine
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orderList.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#DDCCF2] bg-white/80 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDCCF2]/70 pb-3">
                    <div>
                      <span className="text-xs font-semibold text-[#6A2FA0]">
                        Pedido #{order.id.slice(0, 8)}
                      </span>
                      <span className="ml-3 text-xs text-[#2B1445]/60">
                        {new Date(order.created_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#DDCCF2] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#2B1445]">
                      {order.payment_status} · {order.payment_method}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-[#2B1445]/85">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {item.quantity}x {item.name} ({item.size})
                        </span>
                        <span>
                          {formatBRL(item.unit_price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex justify-between border-t border-[#DDCCF2]/60 pt-3 font-serif text-lg font-semibold text-[#2B1445]">
                    <span>Total</span>
                    <span>{formatBRL(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
