import React from 'react';
import { StrengthLevel } from '@/lib/analysis';

interface StrengthBarProps {
  level: StrengthLevel;
  score: number; // 0 to 100
  entropy: number;
}

const StrengthBarComponent: React.FC<StrengthBarProps> = ({ level, score, entropy }) => {
  // 5 segments representing: Very Weak, Weak, Moderate, Strong, Very Strong
  const segmentThresholds = [20, 40, 65, 85, 100];

  const getSegmentColor = (index: number) => {
    const threshold = segmentThresholds[index];
    const isFilled = score >= threshold || (index === 0 && score > 0);

    if (!isFilled) {
      return 'bg-muted/80';
    }

    switch (level) {
      case 'Very Weak':
        return 'bg-rose-500/90';
      case 'Weak':
        return 'bg-amber-500/90';
      case 'Moderate':
        return 'bg-yellow-500/90';
      case 'Strong':
        return 'bg-emerald-500/90';
      case 'Very Strong':
        return 'bg-primary';
    }
  };

  const getTextColor = () => {
    switch (level) {
      case 'Very Weak':
        return 'text-rose-500';
      case 'Weak':
        return 'text-amber-500';
      case 'Moderate':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'Strong':
      case 'Very Strong':
        return 'text-primary';
    }
  };

  return (
    <div className="w-full space-y-1.5 font-sans">
      {/* Metric label row */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Strength:</span>
          <span className={`font-medium ${getTextColor()}`}>{level}</span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
          <span className="text-muted-foreground">
            <span className="text-foreground font-medium">{score}</span>/100
          </span>
          <span className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-muted text-muted-foreground border border-border">
            {entropy} bits
          </span>
        </div>
      </div>

      {/* Segmented bar */}
      <div className="grid grid-cols-5 gap-1 h-1.5 w-full">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-full rounded-[max(0px,calc(var(--radius)-1px))] transition-colors duration-150 ${getSegmentColor(i)}`}
          />
        ))}
      </div>
    </div>
  );
};

export const StrengthBar = React.memo(StrengthBarComponent);
StrengthBar.displayName = 'StrengthBar';
