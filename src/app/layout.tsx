import type { Metadata } from "next";
import { Cormorant_Garamond, Lobster, Montserrat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-montserrat",
  display: "swap",
});

const lobster = Lobster({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-lobster",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Misterius Lingerie — Lingerie romântica, com brilho de estrela",
  description:
    "Peças que a gente usa por dentro e sente por fora. Rendas, tules e toque suave com um segredo bom de guardar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorant.variable} ${montserrat.variable} ${lobster.variable}`}
    >
      <body className="min-h-screen bg-[#F4EEFB] text-[#2B1445] font-sans antialiased selection:bg-[#DDCCF2] selection:text-[#2B1445]">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
