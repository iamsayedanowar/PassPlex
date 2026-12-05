import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | "primary-subtle"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-[var(--radius)] text-sm font-medium transition-[background-color,border-color,color,opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985] select-none cursor-pointer"

    const variants = {
      default:
        "bg-primary text-primary-foreground hover:opacity-90 shadow-2xs font-semibold",
      "primary-subtle":
        "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 font-semibold",
      destructive:
        "bg-destructive text-destructive-foreground hover:opacity-90 shadow-2xs font-semibold",
      outline:
        "border border-border bg-card hover:bg-muted text-foreground shadow-2xs",
      secondary:
        "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      ghost: "hover:bg-muted text-muted-foreground hover:text-foreground",
      link: "text-primary underline-offset-4 hover:underline",
    }

    const sizes = {
      default: "h-9 px-4 py-2 text-sm",
      sm: "h-8 rounded-[var(--radius)] px-3 text-xs",
      lg: "h-11 rounded-[var(--radius)] px-6 text-base",
      icon: "h-9 w-9 p-0",
    }

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
