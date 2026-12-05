import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" | "primary-subtle"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default:
      "border-transparent bg-primary text-primary-foreground font-semibold",
    "primary-subtle":
      "border-primary/20 bg-primary/10 text-primary font-medium",
    secondary:
      "border-transparent bg-secondary text-secondary-foreground font-medium",
    destructive:
      "border-destructive/30 bg-destructive/10 text-destructive font-semibold",
    outline: "text-foreground border-border bg-card",
    success:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold",
    warning:
      "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold",
    info:
      "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400 font-semibold",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[var(--radius)] border px-2 py-0.5 text-xs font-mono transition-colors focus:outline-none focus:ring-1 focus:ring-ring",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
