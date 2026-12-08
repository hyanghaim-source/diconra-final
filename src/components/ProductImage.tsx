import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F0FA] via-[#FAF7F2] to-[#ECE6DC] text-[#6D28D9]/70 p-3 text-center select-none"
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-6 h-6 mb-1.5 opacity-75" />
        <span className="text-[11px] font-medium text-[#52525B] line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
