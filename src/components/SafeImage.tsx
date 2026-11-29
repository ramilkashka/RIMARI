import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE9DC] to-[#E2D8C4] text-[#3B2113] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="44"
          viewBox="0 0 36 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-3 opacity-70"
          aria-hidden="true"
        >
          <rect x="13" y="2" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <path d="M15 9V13H21V9" stroke="currentColor" strokeWidth="1.5" />
          <rect x="5" y="13" width="26" height="29" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10" y="20" width="16" height="14" stroke="currentColor" strokeWidth="1" strokeOpacity="0.5" />
        </svg>
        <span className="font-serif text-base font-medium tracking-wide">
          {fallbackTitle || 'RIMARI'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
