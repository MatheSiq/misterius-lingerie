import React from "react";
import { FourPointStar } from "./FourPointStar";

interface ArchFrameProps {
  imageUrl?: string | null;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

/**
 * Moldura em formato de arco (janela) com borda fina em Roxo Misterius (#6A2FA0),
 * conforme especificado no Manual de Marca.
 */
export function ArchFrame({
  imageUrl,
  alt,
  className = "",
  aspectClassName = "aspect-[4/5]",
}: ArchFrameProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-t-full border border-[#6A2FA0] bg-[#DDCCF2]/55 ${aspectClassName} ${className}`}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={alt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#DDCCF2]/70 via-[#F4EEFB] to-[#DDCCF2]/80 p-6 text-center">
          <div className="relative flex items-center justify-center">
            <FourPointStar size={44} variant="filled" color="#6A2FA0" />
            <FourPointStar
              size={14}
              variant="outlined"
              color="#6A2FA0"
              className="absolute -right-5 -top-3"
            />
            <FourPointStar
              size={11}
              variant="filled"
              color="#E39BD0"
              className="absolute -bottom-3 -left-4"
            />
          </div>
          <span className="mt-4 font-serif italic text-sm text-[#2B1445]/70">
            um segredo em renda
          </span>
        </div>
      )}
    </div>
  );
}
