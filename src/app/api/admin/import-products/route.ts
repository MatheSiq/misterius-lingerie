import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/types/database";

interface ImportRow {
  sku: string;
  name: string;
  description?: string;
  price: number;
  promo_price?: number | null;
  category: string;
  sizes: string[];
  image_url?: string | null;
  in_stock: boolean;
  featured: boolean;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile?.is_admin) {
      return NextResponse.json(
        { error: "Acesso restrito a administradores." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      mode: "upsert" | "replace";
      confirmReplace?: boolean;
      rows: ImportRow[];
    };

    if (!Array.isArray(body.rows) || body.rows.length === 0) {
      return NextResponse.json(
        { error: "Nenhum produto válido enviado para importação." },
        { status: 400 }
      );
    }

    if (body.mode === "replace" && body.confirmReplace !== true) {
      return NextResponse.json(
        {
          error:
            "Confirmação explícita obrigatória para substituir toda a base de produtos.",
        },
        { status: 400 }
      );
    }

    const prepared = body.rows.map((row) => {
      const validCategory = PRODUCT_CATEGORIES.includes(
        row.category as (typeof PRODUCT_CATEGORIES)[number]
      )
        ? row.category
        : "Conjuntos";

      const baseSlug = slugify(row.name || row.sku);
      const skuSuffix = slugify(row.sku);

      return {
        sku: String(row.sku).trim(),
        name: String(row.name).trim(),
        slug: `${baseSlug}-${skuSuffix}`,
        description: row.description ? String(row.description).trim() : null,
        price: Number(row.price),
        promo_price:
          row.promo_price && Number(row.promo_price) > 0
            ? Number(row.promo_price)
            : null,
        category: validCategory,
        sizes:
          Array.isArray(row.sizes) && row.sizes.length > 0
            ? row.sizes
            : ["P", "M", "G"],
        image_url: row.image_url ? String(row.image_url).trim() : null,
        in_stock: Boolean(row.in_stock),
        featured: Boolean(row.featured),
        updated_at: new Date().toISOString(),
      };
    });

    if (body.mode === "replace") {
      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      if (deleteError) {
        return NextResponse.json(
          { error: `Erro ao limpar base atual: ${deleteError.message}` },
          { status: 500 }
        );
      }

      const { error: insertError } = await supabase
        .from("products")
        .insert(prepared);

      if (insertError) {
        return NextResponse.json(
          { error: `Erro ao inserir novos produtos: ${insertError.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ok: true,
        count: prepared.length,
        mode: "replace",
      });
    }

    // Modo 1: Upsert por SKU
    const { error: upsertError } = await supabase
      .from("products")
      .upsert(prepared, { onConflict: "sku" });

    if (upsertError) {
      return NextResponse.json(
        { error: `Erro ao atualizar/adicionar produtos: ${upsertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      count: prepared.length,
      mode: "upsert",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Erro ao importar planilha.",
      },
      { status: 500 }
    );
  }
}
