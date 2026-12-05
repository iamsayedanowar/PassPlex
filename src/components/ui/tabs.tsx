import * as React from "react"
import { cn } from "@/lib/utils"

export interface TabItem {
  id: string
  label: string
  shortLabel?: string
  icon?: React.ReactNode
}

export interface TabsProps {
  tabs: TabItem[]
  activeTab: string
  onChange: (tabId: string) => void
  className?: string
  ariaLabel?: string
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
  ariaLabel = "Credential studio tabs",
}) => {
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([])

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index
    if (e.key === "ArrowRight") {
      e.preventDefault()
      nextIndex = (index + 1) % tabs.length
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      nextIndex = (index - 1 + tabs.length) % tabs.length
    } else if (e.key === "Home") {
      e.preventDefault()
      nextIndex = 0
    } else if (e.key === "End") {
      e.preventDefault()
      nextIndex = tabs.length - 1
    }

    if (nextIndex !== index) {
      onChange(tabs[nextIndex].id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "grid grid-cols-2 md:grid-cols-4 gap-1 w-full rounded-[var(--radius)] bg-muted/50 p-1 text-muted-foreground border border-border",
        className
      )}
    >
      {tabs.map((tab, idx) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[idx] = el
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-[max(0px,calc(var(--radius)-4px))] px-3 py-2 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring select-none cursor-pointer min-w-0 w-full overflow-hidden",
              isActive
                ? "bg-card text-primary shadow-xs border border-border"
                : "hover:text-foreground text-muted-foreground hover:bg-card/50"
            )}
          >
            {tab.icon && (
              <span className={cn("shrink-0", isActive ? "text-primary" : "text-muted-foreground")}>
                {tab.icon}
              </span>
            )}
            <span className="truncate">
              {tab.shortLabel ? (
                <>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              ) : (
                tab.label
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
