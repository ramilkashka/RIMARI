import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface PerfumeIntroAnimationProps {
  brandName?: string;
  brandTagline?: string;
  onComplete: () => void;
}

interface MistDrop {
  id: number;
  dx: number;
  dy: number;
  r: number;
  delay: number;
  duration: number;
  opacity: number;
  color: string;
}

// Restrained micro-droplets dispersing gently rightward & slightly upward from the nozzle
const MIST_DROPS: MistDrop[] = [
  { id: 1, dx: 42, dy: -14, r: 1.4, delay: 0.45, duration: 0.8, opacity: 0.85, color: '#FAF8F3' },
  { id: 2, dx: 64, dy: -22, r: 1.1, delay: 0.48, duration: 0.88, opacity: 0.7, color: '#DFC592' },
  { id: 3, dx: 56, dy: -4, r: 1.5, delay: 0.46, duration: 0.82, opacity: 0.8, color: '#EAE7D1' },
  { id: 4, dx: 82, dy: -12, r: 1.1, delay: 0.52, duration: 0.94, opacity: 0.6, color: '#FAF8F3' },
  { id: 5, dx: 72, dy: 5, r: 1.2, delay: 0.5, duration: 0.86, opacity: 0.7, color: '#DFC592' },
  { id: 6, dx: 48, dy: 4, r: 1.0, delay: 0.47, duration: 0.78, opacity: 0.75, color: '#EAE7D1' },
  { id: 7, dx: 92, dy: -4, r: 0.9, delay: 0.56, duration: 0.96, opacity: 0.5, color: '#FAF8F3' },
  { id: 8, dx: 58, dy: -26, r: 0.9, delay: 0.54, duration: 0.9, opacity: 0.55, color: '#EAE7D1' },
  { id: 9, dx: 34, dy: -6, r: 1.1, delay: 0.44, duration: 0.72, opacity: 0.85, color: '#FAF8F3' },
];

export const PerfumeIntroAnimation: React.FC<PerfumeIntroAnimationProps> = ({
  brandName = 'RIMARI',
  brandTagline = 'Eau de Parfum',
  onComplete,
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisible(false);
      onComplete();
      return;
    }

    const closeTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1850);

    const finishTimer = window.setTimeout(() => {
      onComplete();
    }, 2400);

    return () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    window.setTimeout(onComplete, 450);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="rimari-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#3B2113] text-[#FAF8F3] overflow-hidden select-none px-6"
          aria-label={`Заставка ${brandName}`}
        >
          {/* Quiet skip action */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-5 right-5 sm:top-7 sm:right-8 z-30 text-[12px] tracking-[0.04em] text-[#CBBFA8] hover:text-[#FAF8F3] transition-colors cursor-pointer"
          >
            Пропустить
          </button>

          {/* Strictly centered minimalist flacon + company wordmark below */}
          <div className="flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center justify-center"
            >
              {/* viewBox wraps ONLY the bottle so the bottle stays 100% centered; overflow-visible lets spray emit cleanly to the right */}
              <svg
                viewBox="0 0 120 148"
                className="w-[104px] sm:w-[120px] h-auto block mx-auto overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="rimariMinimalMist" x1="0" y1="0.5" x2="1" y2="0.5">
                    <stop offset="0%" stopColor="#FAF8F3" stopOpacity="0.34" />
                    <stop offset="55%" stopColor="#EAE7D1" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#EAE7D1" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Slender metallic collar */}
                <rect
                  x="52"
                  y="36"
                  width="16"
                  height="5"
                  rx="0.5"
                  fill="#CBBFA8"
                  fillOpacity="0.85"
                />

                {/* Minimalist atomizer cap (presses gently to trigger spray) */}
                <motion.g
                  initial={{ y: 0 }}
                  animate={{ y: [0, 0, 2.8, 0] }}
                  transition={{
                    duration: 0.38,
                    delay: 0.34,
                    times: [0, 0.2, 0.55, 1],
                    ease: 'easeInOut',
                  }}
                >
                  <rect
                    x="48"
                    y="14"
                    width="24"
                    height="22"
                    rx="2"
                    fill="#2C170D"
                    stroke="#EAE7D1"
                    strokeWidth="1.25"
                  />
                  {/* Fine atomizer nozzle dot */}
                  <circle cx="72" cy="24" r="1.6" fill="#EAE7D1" />
                </motion.g>

                {/* Restrained translucent mist cone */}
                <motion.path
                  d="M74 24 L158 2 L158 46 Z"
                  fill="url(#rimariMinimalMist)"
                  initial={{ opacity: 0, scaleX: 0.15 }}
                  animate={{
                    opacity: [0, 0.85, 0],
                    scaleX: [0.15, 1, 1.1],
                  }}
                  style={{ originX: '74px', originY: '24px' }}
                  transition={{
                    duration: 0.85,
                    delay: 0.44,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />

                {/* Two delicate mist dispersion arcs */}
                {[
                  { d: 'M84 19 Q95 24 84 29', delay: 0.44 },
                  { d: 'M98 14 Q114 24 98 34', delay: 0.5 },
                ].map((arc, idx) => (
                  <motion.path
                    key={idx}
                    d={arc.d}
                    fill="none"
                    stroke="#EAE7D1"
                    strokeWidth="0.95"
                    strokeLinecap="round"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: [0, 0.55, 0], scale: [0.7, 1.06, 1.18] }}
                    style={{ originX: '74px', originY: '24px' }}
                    transition={{ duration: 0.75, delay: arc.delay, ease: 'easeOut' }}
                  />
                ))}

                {/* Fine minimalist spray droplets */}
                {MIST_DROPS.map((drop) => (
                  <motion.circle
                    key={drop.id}
                    cx="74"
                    cy="24"
                    r={drop.r}
                    fill={drop.color}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    animate={{
                      opacity: [0, drop.opacity, 0],
                      x: [0, drop.dx * 0.65, drop.dx],
                      y: [0, drop.dy * 0.65, drop.dy],
                      scale: [0.5, 1.05, 0.4],
                    }}
                    transition={{
                      duration: drop.duration,
                      delay: drop.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />
                ))}

                {/* Clean symmetrical glass body */}
                <rect
                  x="28"
                  y="41"
                  width="64"
                  height="92"
                  rx="4"
                  fill="#FAF8F3"
                  fillOpacity="0.04"
                  stroke="#EAE7D1"
                  strokeWidth="1.25"
                />

                {/* Restrained translucent liquid level */}
                <motion.rect
                  x="33"
                  y="62"
                  width="54"
                  height="66"
                  rx="2"
                  fill="#C49B63"
                  fillOpacity="0.22"
                  initial={{ y: 62, height: 66 }}
                  animate={{ y: [62, 63.5, 62.8], height: [66, 64.5, 65.2] }}
                  transition={{ duration: 0.7, delay: 0.44, ease: 'easeOut' }}
                />

                {/* Fine liquid surface line */}
                <motion.line
                  x1="34"
                  y1="62"
                  x2="86"
                  y2="62"
                  stroke="#EAE7D1"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                  animate={{ y1: [62, 63.5, 62.8], y2: [62, 63, 62.8] }}
                  transition={{ duration: 0.7, delay: 0.44, ease: 'easeOut' }}
                />

                {/* Minimalist vertical dip tube */}
                <line
                  x1="60"
                  y1="41"
                  x2="60"
                  y2="124"
                  stroke="#EAE7D1"
                  strokeOpacity="0.24"
                  strokeWidth="0.9"
                />

                {/* Minimalist parchment label (clean geometric accent) */}
                <rect
                  x="44"
                  y="74"
                  width="32"
                  height="38"
                  rx="1"
                  fill="#F6F2EA"
                  fillOpacity="0.94"
                />
                <line
                  x1="51"
                  y1="93"
                  x2="69"
                  y2="93"
                  stroke="#3B2113"
                  strokeOpacity="0.45"
                  strokeWidth="0.8"
                />
              </svg>
            </motion.div>

            {/* Company Wordmark Below */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 sm:mt-8 flex flex-col items-center relative z-30"
            >
              <div className="font-serif text-[32px] sm:text-[40px] font-medium tracking-[0.26em] pl-[0.26em] text-[#FAF8F3] leading-none">
                {brandName}
              </div>
              {brandTagline && (
                <div className="mt-2.5 text-[11px] sm:text-[12px] tracking-[0.2em] pl-[0.2em] uppercase text-[#CBBFA8]">
                  {brandTagline}
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
