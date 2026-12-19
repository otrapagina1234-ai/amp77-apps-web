import { useState } from 'react';

interface AppIconProps {
  src: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export function AppIcon({ src, name, size = 'md' }: AppIconProps) {
  const [failed, setFailed] = useState(false);

  const sizeClasses =
    size === 'lg'
      ? 'w-20 h-20 rounded-2xl'
      : size === 'sm'
        ? 'w-11 h-11 rounded-xl'
        : 'w-16 h-16 rounded-2xl';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`Icono de ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClasses} object-cover bg-slate-100 border border-slate-200/80 shrink-0`}
      />
    );
  }

  const lower = name.toLowerCase();
  const isTv = lower.includes('tdt') || lower.includes('tele') || lower.includes('tv');
  const isRoute = lower.includes('ruta') || lower.includes('viaje') || lower.includes('map');
  const isClock = lower.includes('fichaje') || lower.includes('horario');

  const bgGradient = isTv
    ? 'from-[#0F172A] to-[#005E5C]'
    : isRoute
      ? 'from-[#006B68] to-[#1E3A5F]'
      : 'from-slate-800 to-slate-900';

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      aria-label={`Icono de ${name}`}
      className={`${sizeClasses} bg-gradient-to-br ${bgGradient} text-white flex items-center justify-center shrink-0 border border-slate-900/10`}
    >
      {isTv ? (
        <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" aria-hidden="true">
          <path
            d="M11 7l5 5 5-5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="5"
            y="12"
            width="22"
            height="14"
            rx="3"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="22.5" cy="19" r="1.5" fill="currentColor" />
          <path d="M9 17h8M9 21h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : isRoute ? (
        <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" aria-hidden="true">
          <path
            d="M8 23c0-4 8-3 8-7s-6-3-6-7"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="10" cy="7.5" r="2.2" fill="currentColor" />
          <path
            d="M22 14a4 4 0 0 1 4 4c0 3-4 7-4 7s-4-4-4-7a4 4 0 0 1 4-4z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="22" cy="18" r="1.3" fill="currentColor" />
        </svg>
      ) : isClock ? (
        <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="2.2" />
          <path
            d="M16 11v5.5l3.5 2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span className="font-display font-bold text-lg tracking-tight">{initials || 'A7'}</span>
      )}
    </div>
  );
}
