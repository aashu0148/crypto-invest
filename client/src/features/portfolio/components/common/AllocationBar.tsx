'use client';

import { cn } from '@/shared/utils';
import { Allocation } from '../../types';

interface AllocationBarProps {
  allocations: Allocation[];
  className?: string;
}

const COLORS = [
  'bg-emerald-500',
  'bg-blue-500',
  'bg-purple-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
];

export function AllocationBar({ allocations, className }: AllocationBarProps) {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex h-3 rounded-full overflow-hidden bg-slate-100">
        {allocations.map((allocation, index) => (
          <div
            key={allocation.symbol}
            className={cn(COLORS[index % COLORS.length], 'transition-all duration-300')}
            style={{ width: `${allocation.percentage}%` }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mt-3">
        {allocations.map((allocation, index) => (
          <div key={allocation.symbol} className="flex items-center gap-1.5 text-xs">
            <div className={cn('w-2.5 h-2.5 rounded-full', COLORS[index % COLORS.length])} />
            <span className="text-slate-600">
              {allocation.symbol} ({allocation.percentage}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

