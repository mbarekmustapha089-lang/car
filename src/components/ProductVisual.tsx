import React, { useState } from 'react';
import { Product } from '../types/shop';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ product, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (product.image && !failed) {
    const fitClass =
      product.imageFit === 'contain'
        ? 'object-contain bg-white p-3'
        : 'object-cover object-center';
    return (
      <img
        src={product.image}
        alt={product.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full ${fitClass} ${className}`}
      />
    );
  }

  // Dedicated bespoke editorial SVG presentation for the 4-scent Discovery Set or fallback
  if (product.id === 'set-discovery-04') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-b from-[#F4F3EF] to-[#E9E7E0] flex flex-col items-center justify-center p-6 select-none ${className}`}
        aria-label={product.imageAlt}
      >
        <svg
          viewBox="0 0 320 220"
          className="w-full max-w-[260px] h-auto"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Mineral pedestal */}
          <rect x="24" y="166" width="272" height="18" rx="2" fill="#D9D7CE" />
          <rect x="24" y="164" width="272" height="3" fill="#E6E4DC" />

          {/* Four numbered miniature flacons */}
          {[
            { x: 52, code: '01', tint: '#2B2926' },
            { x: 102, code: '02', tint: '#7D8A82' },
            { x: 152, code: '03', tint: '#7A5434' },
            { x: 202, code: '04', tint: '#283F33' },
          ].map((bottle) => (
            <g key={bottle.code}>
              {/* Cap */}
              <rect x={bottle.x + 8} y="74" width="20" height="14" rx="2" fill="#181817" />
              {/* Neck */}
              <rect x={bottle.x + 12} y="88" width="12" height="6" fill="#2F2F2C" />
              {/* Glass body */}
              <rect
                x={bottle.x}
                y="94"
                width="36"
                height="70"
                rx="3"
                fill={bottle.tint}
                fillOpacity="0.88"
              />
              {/* Label */}
              <rect x={bottle.x + 3} y="108" width="30" height="36" rx="1" fill="#FAFAF8" />
              <text
                x={bottle.x + 18}
                y="123"
                textAnchor="middle"
                fill="#141413"
                fontSize="7"
                fontFamily="sans-serif"
                letterSpacing="0.8"
              >
                VELORIS
              </text>
              <text
                x={bottle.x + 18}
                y="136"
                textAnchor="middle"
                fill="#5A5955"
                fontSize="9"
                fontFamily="serif"
                fontWeight="600"
              >
                No.{bottle.code}
              </text>
            </g>
          ))}

          {/* Compact anodized diffuser puck */}
          <rect x="252" y="122" width="26" height="42" rx="13" fill="#1E1E1D" />
          <rect x="256" y="129" width="18" height="2" rx="1" fill="#5A5955" />
          <rect x="256" y="135" width="18" height="2" rx="1" fill="#5A5955" />
          <rect x="256" y="141" width="18" height="2" rx="1" fill="#5A5955" />
        </svg>
        <p className="text-[11px] uppercase tracking-widest text-[#5A5955] mt-2">
          4 × 10 ml · Magnet-Diffusor
        </p>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-[#EAE9E4] flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <span className="text-xs uppercase tracking-widest text-[#5A5955] mb-1">
        {product.code}
      </span>
      <span className="font-display text-2xl text-[#141413]">{product.name}</span>
    </div>
  );
};
