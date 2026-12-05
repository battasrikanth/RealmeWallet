import React from 'react';

export function RealmeowMascot({ className = 'w-20 h-20' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      {/* Glow halo */}
      <circle cx="60" cy="62" r="46" fill="#FFE066" fillOpacity="0.16" />
      {/* Cat Ears */}
      <path d="M28 48L36 20L54 38Z" fill="#FFE066" stroke="#111318" strokeWidth="3" strokeLinejoin="round" />
      <path d="M92 48L84 20L66 38Z" fill="#FFE066" stroke="#111318" strokeWidth="3" strokeLinejoin="round" />
      <path d="M35 42L39 29L48 39Z" fill="#111318" />
      <path d="M85 42L81 29L72 39Z" fill="#111318" />
      {/* Cat Head */}
      <rect x="24" y="36" width="72" height="60" rx="28" fill="#FFE066" stroke="#111318" strokeWidth="3" />
      {/* Laser Sunglasses */}
      <path
        d="M22 52H98V64C98 70.6 92.6 76 86 76H69C64.2 76 61.2 73 60 69C58.8 73 55.8 76 51 76H34C27.4 76 22 70.6 22 64V52Z"
        fill="#111318"
      />
      {/* Specular highlights on shades */}
      <path d="M31 56H42L37 70H28L31 56Z" fill="#FFE066" fillOpacity="0.28" />
      <path d="M68 56H79L74 70H65L68 56Z" fill="#FFE066" fillOpacity="0.28" />
      {/* Nose & Whiskers */}
      <path d="M56 80H64L60 85Z" fill="#111318" />
      <path d="M53 86C56 89 64 89 67 86" stroke="#111318" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 74H27M16 81H27M93 74H104M93 81H104" stroke="#111318" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function AshokaEmblem({ className = 'w-6 h-6', color = '#1E293B' }) {
  return (
    <svg viewBox="0 0 40 48" fill="none" className={className} aria-hidden="true">
      <circle cx="20" cy="10" r="4.5" fill={color} />
      <circle cx="12" cy="13" r="3.5" fill={color} />
      <circle cx="28" cy="13" r="3.5" fill={color} />
      <path d="M10 18H30L28 29H12L10 18Z" fill={color} />
      <rect x="8" y="30" width="24" height="3.5" rx="1.5" fill={color} />
      <circle cx="20" cy="37.5" r="4" stroke={color} strokeWidth="2" />
      <path d="M11 44H29" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function UidaiSunburst({ className = 'w-9 h-7' }) {
  return (
    <svg viewBox="0 0 60 44" fill="none" className={className} aria-hidden="true">
      <path d="M8 28C14 14 26 8 38 12C45 14 50 20 52 28" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M13 28C18 18 27 14 36 16C42 18 46 22 47 28" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M19 28C23 21 30 19 37 22C40 23.5 42 25.5 42.5 28" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
      <circle cx="30" cy="27" r="4.2" fill="#DC2626" />
      <text x="30" y="39" textAnchor="middle" fill="#B91C1C" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
        AADHAAR
      </text>
    </svg>
  );
}

export function SatvenSignatorySvg({ className = 'w-24 h-8' }) {
  return (
    <svg viewBox="0 0 130 42" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 28C13 18 16 11 18 10C19 9 18 26 21 27C24 28 29 14 34 15C38 16 34 26 39 25C44 24 47 16 52 17C56 18 54 25 59 24C64 23 68 15 73 16C78 17 77 25 83 24C89 23 95 10 101 11C106 12 96 27 104 26C110 25 117 17 124 19"
        stroke="#1E293B"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 32C46 29 88 28 118 30" stroke="#334155" strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.6" />
    </svg>
  );
}
