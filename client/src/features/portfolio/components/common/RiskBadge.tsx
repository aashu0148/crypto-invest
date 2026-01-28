'use client';

import { Badge } from '@/shared/components';
import { cn } from '@/shared/utils';
import { RISK_COLORS } from '../../constants';

interface RiskBadgeProps {
  level: 'low' | 'medium' | 'high';
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const colors = RISK_COLORS[level];
  
  return (
    <Badge
      className={cn(
        colors.bg,
        colors.text,
        'border',
        colors.border,
        'capitalize',
        className
      )}
    >
      {level} Risk
    </Badge>
  );
}

