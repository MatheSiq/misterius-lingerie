import React from "react";

interface MisteriusLogoProps {
  variant?: "vertical" | "horizontal" | "icon";
  theme?: "light" | "dark";
  className?: string;
}

/**
 * Logo oficial atualizada da Misterius Lingerie e Sex Shop.
 * Tipografia script bold ("misterius") com sombra deslocada em Roxo Misterius (#6A2FA0)
 * e subtítulo espaçado "LINGERIE E SEX SHOP", sem estrelas ao redor para máxima
 * legibilidade no cabeçalho e demais áreas do site.
 */
export function MisteriusLogo({
  variant = "horizontal",
  theme = "dark",
  className = "",
}: MisteriusLogoProps) {
  const wordmarkColor = theme === "dark" ? "#F4EEFB" : "#2B1445";
  const wordmarkShadow =
    theme === "dark" ? "2px 3px 0px #6A2FA0" : "2px 3px 0px #DDCCF2";
  const subtitleColor = theme === "dark" ? "#E39BD0" : "#6A2FA0";

  if (variant === "icon") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${className}`}
      >
        <span
          className="font-logo text-3xl leading-none"
          style={{ color: wordmarkColor, textShadow: wordmarkShadow }}
        >
          m
        </span>
      </div>
    );
  }

  if (variant === "vertical") {
    return (
      <div
        className={`inline-flex flex-col items-center text-center select-none ${className}`}
      >
        <span
          className="font-logo text-4xl sm:text-5xl leading-none tracking-normal"
          style={{ color: wordmarkColor, textShadow: wordmarkShadow }}
        >
          misterius
        </span>
        <span
          className="mt-2 font-sans font-normal text-[10px] sm:text-[11px] uppercase tracking-[0.34em]"
          style={{ color: subtitleColor }}
        >
          LINGERIE E SEX SHOP
        </span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-col items-start leading-none select-none ${className}`}
    >
      <span
        className="font-logo text-2xl sm:text-[28px] leading-none tracking-normal"
        style={{ color: wordmarkColor, textShadow: wordmarkShadow }}
      >
        misterius
      </span>
      <span
        className="mt-1 font-sans font-normal text-[8px] sm:text-[9px] uppercase tracking-[0.28em]"
        style={{ color: subtitleColor }}
      >
        LINGERIE E SEX SHOP
      </span>
    </div>
  );
}
