import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente administrativo com SUPABASE_SERVICE_ROLE_KEY.
 * IMPORTANTE: Nunca importar este arquivo em Client Components.
 * Utilizado exclusivamente no servidor (API Routes / Server Actions)
 * para ler credenciais de pagamento em store_settings e registrar pedidos.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Variáveis NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias no servidor."
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
