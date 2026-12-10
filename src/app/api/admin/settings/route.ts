import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autenticado.", status: 401 as const };

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) {
    return { error: "Acesso restrito a administradores.", status: 403 as const };
  }

  return { supabase, user };
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("store_settings")
    .select("id, store_name, active_gateway, public_key, access_token, pix_key, whatsapp_number, updated_at")
    .eq("id", 1)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ...data,
    has_access_token: Boolean(data?.access_token),
    access_token: data?.access_token ? "••••••••••••••••" : "",
  });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();

  const updatePayload: Record<string, unknown> = {
    store_name: body.store_name || "Misterius Lingerie",
    active_gateway: body.active_gateway || "pix_whatsapp",
    public_key: body.public_key ?? "",
    pix_key: body.pix_key ?? "",
    whatsapp_number: body.whatsapp_number ?? "",
    updated_at: new Date().toISOString(),
  };

  // Só atualiza o access_token se o admin digitou um novo valor (não mascarado)
  if (
    typeof body.access_token === "string" &&
    body.access_token.trim() !== "" &&
    !body.access_token.includes("••••")
  ) {
    updatePayload.access_token = body.access_token.trim();
  }

  const { error } = await auth.supabase
    .from("store_settings")
    .update(updatePayload)
    .eq("id", 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
