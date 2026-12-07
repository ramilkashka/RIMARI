import React from 'react';

interface FlaconRowProps {
  filledCount: number; // 0..6
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

export const FlaconRow: React.FC<FlaconRowProps> = ({
  filledCount,
  variant = 'dark',
  size = 'md',
}) => {
  const clamped = Math.max(0, Math.min(6, filledCount));
  const flaconSizeClass =
    size === 'sm' ? 'w-6 h-10 sm:w-7 sm:h-11' : 'w-8 h-12 sm:w-9 sm:h-14';

  const strokeEmpty = variant === 'dark' ? '#8C6E58' : '#B9A994';
  const capFillEmpty = variant === 'dark' ? '#5E4230' : '#D8CCB8';
  const glassHighlight =
    variant === 'dark' ? 'rgba(250, 248, 243, 0.22)' : 'rgba(255, 255, 255, 0.72)';
  const strokeFilled = variant === 'dark' ? '#E7C88B' : '#8C5E22';
  const capFillFilled = variant === 'dark' ? '#DFBE7D' : '#3B2113';

  return (
    <div
      className="flex items-end gap-2 sm:gap-2.5"
      role="img"
      aria-label={`Заполнено ${clamped} из 6 флаконов`}
    >
      {Array.from({ length: 6 }, (_, index) => {
        const isFilled = index < clamped;
        const gradId = `flacon-liquid-${variant}-${size}-${index}`;

        return (
          <div
            key={index}
            className="flex flex-col items-center gap-1"
            title={
              isFilled
                ? `Колба ${index + 1}: заполнена`
                : `Колба ${index + 1}: пустая`
            }
          >
            <svg
              viewBox="0 0 32 52"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`${flaconSizeClass} transition-transform duration-200 ${
                isFilled ? 'scale-[1.03]' : ''
              }`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E6C37E" />
                  <stop offset="55%" stopColor="#C49144" />
                  <stop offset="100%" stopColor="#945D1E" />
                </linearGradient>
              </defs>

              {/* Cap */}
              <rect
                x="11"
                y="2"
                width="10"
                height="6.5"
                rx="1.5"
                fill={isFilled ? capFillFilled : capFillEmpty}
              />

              {/* Neck */}
              <rect
                x="12.5"
                y="8.5"
                width="7"
                height="4"
                fill={isFilled ? strokeFilled : strokeEmpty}
                fillOpacity={isFilled ? 0.35 : 0.18}
              />

              {/* Transparent outer flacon body */}
              <rect
                x="5"
                y="12.5"
                width="22"
                height="36.5"
                rx="4"
                fill={
                  isFilled
                    ? variant === 'dark'
                      ? 'rgba(230, 195, 126, 0.12)'
                      : 'rgba(196, 145, 68, 0.12)'
                    : 'transparent'
                }
                stroke={isFilled ? strokeFilled : strokeEmpty}
                strokeWidth="1.5"
              />

              {/* Liquid inside when filled */}
              {isFilled && (
                <>
                  <path
                    d="M6.8 18.5C10.5 17.6 13.8 19.3 16.4 18.7C19.5 18 22.4 17.8 25.2 18.6V45.2C25.2 46.4 24.2 47.4 23 47.4H9C7.8 47.4 6.8 46.4 6.8 45.2V18.5Z"
                    fill={`url(#${gradId})`}
                  />
                  {/* Subtle fluid surface glint */}
                  <line
                    x1="7.5"
                    y1="19"
                    x2="24.5"
                    y2="19"
                    stroke="#F8E7BF"
                    strokeWidth="0.9"
                    strokeOpacity="0.65"
                  />
                </>
              )}

              {/* Glass reflection highlight */}
              <line
                x1="9"
                y1="16"
                x2="9"
                y2="44.5"
                stroke={glassHighlight}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>

            <span
              className={`text-[10px] leading-none tabular-nums font-medium ${
                isFilled
                  ? variant === 'dark'
                    ? 'text-[#EBD095]'
                    : 'text-[#3B2113]'
                  : variant === 'dark'
                    ? 'text-[#9E8572]'
                    : 'text-[#967E6E]'
              }`}
            >
              {index + 1}
            </span>
          </div>
        );
      })}
    </div>
  );
};
