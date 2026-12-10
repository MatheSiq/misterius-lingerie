import React from "react";

interface FourPointStarProps {
  size?: number;
  variant?: "filled" | "outlined";
  color?: string;
  className?: string;
  strokeWidth?: number;
}

/**
 * Estrela de quatro pontas com lados curvos — elemento oficial da marca Misterius Lingerie.
 * Nunca utilizar estrelas de cinco pontas.
 */
export function FourPointStar({
  size = 24,
  variant = "filled",
  color = "currentColor",
  className = "",
  strokeWidth = 1.6,
}: FourPointStarProps) {
  // Caminho SVG com curvas quadráticas suaves formando 4 pontas afiadas
  const path =
    "M50 2 C52 34 66 48 98 50 C66 52 52 66 50 98 C48 66 34 52 2 50 C34 48 48 34 50 2 Z";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d={path}
        fill={variant === "filled" ? color : "none"}
        stroke={variant === "outlined" ? color : "none"}
        strokeWidth={variant === "outlined" ? strokeWidth * 2.5 : 0}
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface StarConstellationProps {
  theme?: "dark" | "light";
  className?: string;
}

/**
 * Constelação oficial: 1 estrela maior + 4 pequenas misturando cheias e vazadas.
 * Regra do manual: Roxo sobre fundo claro; Orquídea e Lilás sobre fundo escuro.
 * Nunca posicionar sobre rostos, produtos ou textos.
 */
export function StarConstellation({
  theme = "dark",
  className = "",
}: StarConstellationProps) {
  const primaryColor = theme === "dark" ? "#E39BD0" : "#6A2FA0";
  const secondaryColor = theme === "dark" ? "#DDCCF2" : "#6A2FA0";

  return (
    <div
      className={`pointer-events-none select-none relative w-36 h-36 ${className}`}
      aria-hidden="true"
    >
      {/* Estrela principal */}
      <FourPointStar
        size={62}
        variant="filled"
        color={primaryColor}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      />
      {/* Pequena vazada superior esquerda */}
      <FourPointStar
        size={22}
        variant="outlined"
        color={secondaryColor}
        strokeWidth={2}
        className="absolute left-2 top-3 opacity-85"
      />
      {/* Pequena cheia superior direita */}
      <FourPointStar
        size={14}
        variant="filled"
        color={secondaryColor}
        className="absolute right-4 top-2 opacity-80"
      />
      {/* Pequena vazada inferior direita */}
      <FourPointStar
        size={18}
        variant="outlined"
        color={primaryColor}
        strokeWidth={2}
        className="absolute right-2 bottom-4 opacity-90"
      />
      {/* Pequena cheia inferior esquerda */}
      <FourPointStar
        size={12}
        variant="filled"
        color={primaryColor}
        className="absolute left-5 bottom-3 opacity-75"
      />
    </div>
  );
}
