import * as React from "react"
import { cn } from "@/lib/utils"

export interface SliderProps {
  min: number
  max: number
  step?: number
  value: number
  onValueChange: (val: number) => void
  disabled?: boolean
  className?: string
  ariaLabel?: string
}

export const Slider: React.FC<SliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onValueChange,
  disabled = false,
  className,
  ariaLabel = "Slider",
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))

  return (
    <div className={cn("relative flex w-full touch-none select-none items-center py-2", className)}>
      <div className="relative h-2 w-full grow overflow-hidden rounded-[var(--radius)] bg-muted border border-border/80">
        <div
          className="h-full bg-primary transition-all duration-75"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onValueChange(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
      {/* Visual thumb indicator aligned to the percentage */}
      <div
        className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 -translate-x-1/2 rounded-[var(--radius)] border-2 border-primary bg-background shadow-xs ring-offset-background transition-transform duration-75"
        style={{ left: `${percentage}%` }}
      />
    </div>
  )
}
