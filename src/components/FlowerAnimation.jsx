import { useId } from 'react';
import { motion } from 'framer-motion';

// A vintage-tinted blue lily: 6 petals blooming from the centre.
export default function FlowerAnimation({ size = 220, delay = 0 }) {
  const gradientId = useId();
  const petalAngles = [0, 60, 120, 180, 240, 300];
  const stamenOffsets = [-18, 0, 18];

  return (
    <svg
      width={size}
      height={size}
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 6px 14px rgba(78, 14, 30, 0.22))' }}
    >
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="100%" r="100%">
          <stop offset="0" stopColor="#4E0E1E" />
          <stop offset="0.35" stopColor="#5C7199" />
          <stop offset="1" stopColor="#9AB0CE" />
        </radialGradient>
      </defs>

      {petalAngles.map((angle, index) => (
        <motion.path
          key={angle}
          d="M0 0C-22 -30 -18 -70 0 -92C18 -70 22 -30 0 0Z"
          fill={`url(#${gradientId})`}
          stroke="#FFF9F0"
          strokeWidth="0.9"
          style={{ originX: 0, originY: 0, rotate: angle }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.94 }}
          transition={{
            delay: delay + index * 0.22,
            duration: 1.6,
            ease: 'easeOut',
          }}
        />
      ))}

      {stamenOffsets.map((offset) => (
        <motion.circle
          key={offset}
          cx={offset * 0.6}
          cy={-22 + Math.abs(offset) * 0.3}
          r="2.8"
          fill="#FFF9F0"
          stroke="#C49A6C"
          strokeWidth="0.8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 2 }}
        />
      ))}
    </svg>
  );
}
