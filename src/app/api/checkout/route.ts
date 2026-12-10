import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatBRL, isSupabaseConfigured } from "@/lib/utils";
import type { OrderItem, StoreSettings } from "@/types/database";

interface CheckoutBody {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingMethod: string;
  shippingCep?: string;
  shippingAddress?: string;
  shippingCost: number;
  items: OrderItem[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutBody;

    if (!body.customerName || !body.customerEmail || !body.customerPhone) {
      return NextResponse.json(
        { error: "Preencha nome, e-mail e telefone para continuar." },
        { status: 400 }
      );
    }

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Sua sacola está vazia." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase não configurado no servidor (.env.local). Configure para processar pedidos reais.",
        },
        { status: 503 }
      );
    }

    const supabaseUserClient = await createClient();
    const {
      data: { user },
    } = await supabaseUserClient.auth.getUser();

    const adminClient = createAdminClient();

    // 1. Validar preços no servidor a partir do banco de dados
    const productIds = body.items.map((i) => i.product_id);
    const { data: dbProducts } = await adminClient
      .from("products")
      .select("id, sku, name, price, promo_price, in_stock")
      .in("id", productIds);

    const dbMap = new Map((dbProducts ?? []).map((p) => [p.id, p]));

    let subtotal = 0;
    const validatedItems: OrderItem[] = body.items.map((item) => {
      const dbProd = dbMap.get(item.product_id);
      const unitPrice = dbProd
        ? Number(dbProd.promo_price ?? dbProd.price)
        : Number(item.unit_price);
      const qty = Math.max(1, Number(item.quantity) || 1);
      subtotal += unitPrice * qty;
      return {
        ...item,
        name: dbProd?.name ?? item.name,
        sku: dbProd?.sku ?? item.sku,
        unit_price: unitPrice,
        quantity: qty,
      };
    });

    const shippingCost = Math.max(0, Number(body.shippingCost) || 0);
    const total = Number((subtotal + shippingCost).toFixed(2));

    // 2. Ler configurações e credenciais de pagamento SOMENTE no servidor
    const { data: settingsData } = await adminClient
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .single();

    const settings: StoreSettings = (settingsData as StoreSettings) ?? {
      id: 1,
      store_name: "Misterius Lingerie",
      active_gateway: "pix_whatsapp",
      public_key: "",
      access_token: "",
      pix_key: "",
      whatsapp_number: "",
    };

    // 3. Registrar pedido no banco
    const { data: order, error: orderError } = await adminClient
      .from("orders")
      .insert({
        user_id: user?.id ?? null,
        customer_name: body.customerName,
        customer_email: body.customerEmail,
        customer_phone: body.customerPhone,
        shipping_method: body.shippingMethod || "retirada",
        shipping_cep: body.shippingCep || null,
        shipping_address: body.shippingAddress || null,
        shipping_cost: shippingCost,
        subtotal: Number(subtotal.toFixed(2)),
        total,
        payment_method: settings.active_gateway,
        payment_status: "pending",
        items: validatedItems,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      throw new Error(orderError?.message || "Erro ao salvar pedido.");
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    // 4. Processar conforme o gateway ativo configurado no painel
    if (
      settings.active_gateway === "mercadopago" &&
      settings.access_token?.trim()
    ) {
      const mpResponse = await fetch(
        "https://api.mercadopago.com/checkout/preferences",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${settings.access_token.trim()}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            external_reference: order.id,
            payer: {
              name: body.customerName,
              email: body.customerEmail,
            },
            items: [
              ...validatedItems.map((item) => ({
                id: item.sku,
                title: `${item.name} (Tam: ${item.size})`,
                quantity: item.quantity,
                currency_id: "BRL",
                unit_price: item.unit_price,
              })),
              ...(shippingCost > 0
                ? [
                    {
                      id: "FRETE",
                      title: `Entrega (${body.shippingMethod.toUpperCase()})`,
                      quantity: 1,
                      currency_id: "BRL",
                      unit_price: shippingCost,
                    },
                  ]
                : []),
            ],
            back_urls: {
              success: `${siteUrl}/conta`,
              failure: `${siteUrl}/`,
              pending: `${siteUrl}/conta`,
            },
            auto_return: "approved",
          }),
        }
      );

      if (mpResponse.ok) {
        const mpData = await mpResponse.json();
        await adminClient
          .from("orders")
          .update({ gateway_reference: mpData.id })
          .eq("id", order.id);

        return NextResponse.json({
          orderId: order.id,
          gateway: "mercadopago",
          paymentUrl: mpData.init_point,
          message:
            "Seu pedido foi criado! Clique abaixo para concluir o pagamento no Mercado Pago.",
        });
      }
    }

    if (
      settings.active_gateway === "asaas" &&
      settings.access_token?.trim()
    ) {
      const asaasRes = await fetch("https://api.asaas.com/v3/paymentLinks", {
        method: "POST",
        headers: {
          access_token: settings.access_token.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `Pedido Misterius #${order.id.slice(0, 8)}`,
          description: validatedItems
            .map((i) => `${i.quantity}x ${i.name} (${i.size})`)
            .join(", "),
          value: total,
          billingType: "UNDEFINED",
          chargeType: "DETACHED",
        }),
      });

      if (asaasRes.ok) {
        const asaasData = await asaasRes.json();
        await adminClient
          .from("orders")
          .update({ gateway_reference: asaasData.id })
          .eq("id", order.id);

        return NextResponse.json({
          orderId: order.id,
          gateway: "asaas",
          paymentUrl: asaasData.url,
          message:
            "Seu pedido foi criado! Clique abaixo para concluir o pagamento via Asaas.",
        });
      }
    }

    // Fallback padrão: Pix Manual + WhatsApp (ou caso o gateway externo não esteja com token válido)
    const itemsText = validatedItems
      .map(
        (i) =>
          `• ${i.quantity}x ${i.name} (Tam ${i.size}) - ${formatBRL(
            i.unit_price * i.quantity
          )}`
      )
      .join("\n");

    const whatsappPhone = (settings.whatsapp_number || "").replace(/\D/g, "");
    const whatsappMessage = encodeURIComponent(
      `Olá! Acabei de fazer o pedido #${order.id.slice(
        0,
        8
      )} na Misterius Lingerie:\n\n${itemsText}\n\nTotal: ${formatBRL(
        total
      )}\nNome: ${body.customerName}`
    );

    const whatsappUrl = whatsappPhone
      ? `https://wa.me/${whatsappPhone}?text=${whatsappMessage}`
      : undefined;

    return NextResponse.json({
      orderId: order.id,
      gateway: settings.active_gateway,
      pixKey: settings.pix_key || undefined,
      whatsappUrl,
      message: settings.pix_key
        ? "Pedido registrado! Realize o Pix usando a chave abaixo e envie o comprovante pelo WhatsApp."
        : "Pedido registrado com sucesso! Em breve entraremos em contato para confirmar o pagamento.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Erro interno ao finalizar pedido.",
      },
      { status: 500 }
    );
  }
}
