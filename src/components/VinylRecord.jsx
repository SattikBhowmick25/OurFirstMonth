import { Heart } from 'lucide-react';

const SIZE_MAP = {
  sm: {
    disc: 'w-11 h-11',
    label: 'w-5 h-5',
    hole: 'w-1.5 h-1.5',
    heart: 8,
    border: 'border-2',
  },
  md: {
    disc: 'w-20 h-20',
    label: 'w-9 h-9',
    hole: 'w-2.5 h-2.5',
    heart: 12,
    border: 'border-[3px]',
  },
  lg: {
    disc: 'w-52 h-52 sm:w-60 sm:h-60',
    label: 'w-24 h-24 sm:w-28 sm:h-28',
    hole: 'w-4 h-4',
    heart: 22,
    border: 'border-4',
  },
};

export default function VinylRecord({
  art = '',
  title = '',
  playing = false,
  size = 'md',
  showTonearm = false,
  className = '',
}) {
  const s = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div className={`relative shrink-0 select-none ${className}`}>
      {/* Turntable plinth glow behind large record */}
      {size === 'lg' && (
        <div
          aria-hidden="true"
          className={`absolute -inset-3 rounded-full transition-opacity duration-500 ${
            playing
              ? 'opacity-100 bg-[radial-gradient(circle,rgba(158,27,50,0.22),transparent_70%)]'
              : 'opacity-40 bg-[radial-gradient(circle,rgba(78,14,30,0.12),transparent_70%)]'
          }`}
        />
      )}

      {/* Main vinyl disc (rotates smoothly and freezes in place on pause) */}
      <div
        className={`relative rounded-full vinyl-disc ${s.disc} ${s.border} border-maroon/90 grid place-items-center overflow-hidden`}
      >
        <div
          className={`absolute inset-0 rounded-full grid place-items-center vinyl-spin ${
            playing ? 'is-playing' : ''
          }`}
        >
          {/* Subtle micro-groove ring accent */}
          <span
            aria-hidden="true"
            className="absolute inset-[14%] rounded-full border border-linen/10"
          />
          <span
            aria-hidden="true"
            className="absolute inset-[24%] rounded-full border border-gold/15"
          />

          {/* Center vintage label */}
          <div
            className={`relative ${s.label} rounded-full overflow-hidden border-2 border-gold/70 bg-gradient-to-br from-crimson via-cherry to-maroon grid place-items-center shadow-inner`}
          >
            {art ? (
              <img
                src={art}
                alt={title ? `${title} cover art` : 'Album cover art'}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <Heart
                size={s.heart}
                className="text-linen/90"
                fill="currentColor"
                aria-hidden="true"
              />
            )}

            {/* Center spindle hole */}
            <span
              aria-hidden="true"
              className={`absolute ${s.hole} rounded-full bg-cream border border-maroon/80 shadow-sm`}
            />
          </div>
        </div>

        {/* Stationary glossy light sheen across grooves */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full vinyl-sheen pointer-events-none"
        />
      </div>

      {/* Animated vintage tonearm for the featured turntable */}
      {showTonearm && (
        <svg
          viewBox="0 0 100 120"
          aria-hidden="true"
          className={`tonearm pointer-events-none absolute -top-3 -right-5 w-20 h-24 sm:w-24 sm:h-28 drop-shadow-md ${
            playing ? 'is-playing' : ''
          }`}
        >
          {/* Pivot base */}
          <circle cx="78" cy="22" r="11" fill="#4E0E1E" stroke="#C49A6C" strokeWidth="2.5" />
          <circle cx="78" cy="22" r="4.5" fill="#C49A6C" />
          {/* Counterweight */}
          <rect x="74" y="4" width="8" height="10" rx="2" fill="#9E1B32" />
          {/* Arm shaft */}
          <path
            d="M78 24 L54 88 L42 98"
            fill="none"
            stroke="#C49A6C"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cartridge headshell */}
          <rect
            x="33"
            y="95"
            width="14"
            height="10"
            rx="2"
            transform="rotate(42 40 100)"
            fill="#9E1B32"
            stroke="#FFF9F0"
            strokeWidth="1"
          />
        </svg>
      )}
    </div>
  );
}
