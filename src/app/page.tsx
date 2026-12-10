import React from "react";
import { createClient } from "@/lib/supabase/server";
import { DEMO_PRODUCTS } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/utils";
import { StorefrontClient } from "@/components/store/StorefrontClient";
import type { Product } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (!isSupabaseConfigured()) {
    return (
      <StorefrontClient
        initialProducts={DEMO_PRODUCTS}
        isDemoMode={true}
      />
    );
  }

  const supabase = await createClient();

  const [productsRes, userRes] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.auth.getUser(),
  ]);

  const user = userRes.data.user;
  let isAdmin = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();
    isAdmin = Boolean(profile?.is_admin);
  }

  const products: Product[] =
    productsRes.data && productsRes.data.length > 0
      ? (productsRes.data as Product[])
      : DEMO_PRODUCTS;

  return (
    <StorefrontClient
      initialProducts={products}
      userEmail={user?.email ?? null}
      isAdmin={isAdmin}
      isDemoMode={false}
    />
  );
}
