'use client';

import Image from 'next/image';
import { cn } from '@/shared/utils';

interface CryptoIconProps {
  src?: string;
  symbol: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 24,
  md: 32,
  lg: 48,
};

export function CryptoIcon({ src, symbol, size = 'md', className }: CryptoIconProps) {
  const pixelSize = sizeMap[size];
  
  if (!src) {
    return (
      <div
        className={cn(
          'rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium',
          className
        )}
        style={{ width: pixelSize, height: pixelSize, fontSize: pixelSize * 0.35 }}
      >
        {symbol.slice(0, 2)}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={symbol}
      width={pixelSize}
      height={pixelSize}
      className={cn('rounded-full', className)}
    />
  );
}

