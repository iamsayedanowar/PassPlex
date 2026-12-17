import React, { useState, useEffect, useRef, useId } from 'react';
import { useTheme } from '@/context/useTheme';
import { Moon, Sun, Command, Menu, X, ShieldCheck, KeyRound, HelpCircle, ChevronRight } from 'lucide-react';
import { PassPlexLogo } from './PassPlexLogo';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';

interface HeaderProps {
  onSelectTab?: (tabId: string) => void;
}

const NAV_ITEMS = [
  {
    section: 'studio' as const,
    href: '#studio',
    tabId: 'generator',
    desktopLabel: 'Studio',
    mobileTitle: 'Credential Studio',
    mobileSubtitle: 'Password, passphrase & batch',
    Icon: KeyRound,
  },
  {
    section: 'architecture' as const,
    href: '#architecture',
    anchorId: 'architecture',
    desktopLabel: 'Architecture',
    mobileTitle: 'Cryptographic Architecture',
    mobileSubtitle: 'Rejection sampling & CSPRNG',
    Icon: ShieldCheck,
  },
  {
    section: 'faq' as const,
    href: '#faq',
    anchorId: 'faq',
    desktopLabel: 'FAQ',
    mobileTitle: 'FAQ',
    mobileSubtitle: 'Privacy & security model',
    Icon: HelpCircle,
  },
];

const HeaderComponent: React.FC<HeaderProps> = ({
  onSelectTab,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'studio' | 'architecture' | 'faq'>('studio');
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const hasNativePopover =
    typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  // Synchronize native `popover="auto"` attribute between narrow and wide layouts
  useEffect(() => {
    const menuEl = menuRef.current;
    if (!menuEl || !hasNativePopover) return;

    const mq = window.matchMedia('(min-width: 768px)');
    const syncLayout = () => {
      if (mq.matches) {
        if (menuEl.matches(':popover-open')) {
          menuEl.hidePopover();
        }
        menuEl.removeAttribute('popover');
        setMobileMenuOpen(false);
      } else {
        menuEl.setAttribute('popover', 'auto');
      }
    };

    syncLayout();
    mq.addEventListener('change', syncLayout);
    return () => mq.removeEventListener('change', syncLayout);
  }, [hasNativePopover]);

  // Keep React state synced with native Popover API toggle events
  useEffect(() => {
    const menuEl = menuRef.current;
    if (!menuEl || !hasNativePopover) return;

    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent;
      setMobileMenuOpen(toggleEvent.newState === 'open');
    };

    menuEl.addEventListener('toggle', handleToggle);
    return () => menuEl.removeEventListener('toggle', handleToggle);
  }, [hasNativePopover]);

  // Fallback Escape + outside-click dismissal when native Popover API is unavailable
  useEffect(() => {
    if (hasNativePopover || !mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [hasNativePopover, mobileMenuOpen]);

  const closeMenu = () => {
    const menuEl = menuRef.current;
    if (hasNativePopover && menuEl && menuEl.matches(':popover-open')) {
      menuEl.hidePopover();
    }
    setMobileMenuOpen(false);
  };

  const handleNavClick = (section: 'studio' | 'architecture' | 'faq', tabId?: string, anchorId?: string) => {
    closeMenu();
    setActiveSection(section);

    if (tabId && onSelectTab) {
      onSelectTab(tabId);
    }
    if (anchorId) {
      const el = document.getElementById(anchorId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (!onSelectTab) {
      const el = document.getElementById('studio');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const popoverTriggerProps = hasNativePopover
    ? ({ popoverTarget: menuId, popoverTargetAction: 'toggle' } as Record<string, string>)
    : { onClick: () => setMobileMenuOpen((prev) => !prev) };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center mr-auto md:mr-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 group cursor-pointer rounded-(--radius) focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            aria-label="PassPlex Home — Cryptographic Password Generator"
          >
            <PassPlexLogo className="h-5 sm:h-[22px] w-auto shrink-0" />
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-muted/70 border border-border">
              <ShieldCheck className="w-3 h-3 text-primary" aria-hidden="true" />
              <span>v2.4.0</span>
            </span>
          </a>
        </div>

        {/* Unified Single Navigation Landmark (inline on md+, native anchored popover on mobile) */}
        <nav aria-label="Primary" className="order-3 md:order-2 flex items-center">
          <button
            ref={triggerRef}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls={menuId}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="site-menu-trigger md:hidden inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-xs font-medium text-foreground rounded-(--radius) border border-border bg-card hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
            {...popoverTriggerProps}
          >
            {mobileMenuOpen ? (
              <X className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            ) : (
              <Menu className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            )}
            <span>Menu</span>
          </button>

          <div
            ref={menuRef}
            id={menuId}
            data-fallback-open={!hasNativePopover && mobileMenuOpen ? 'true' : undefined}
            className="site-menu-popover max-md:bg-card max-md:text-card-foreground max-md:border max-md:border-border max-md:rounded-[calc(var(--radius)+4px)] max-md:p-1.5 max-md:shadow-xl"
          >
            <ul className="flex flex-col md:flex-row md:items-center gap-1 md:gap-6 text-xs font-sans">
              {NAV_ITEMS.map(({ section, href, tabId, anchorId, desktopLabel, mobileTitle, mobileSubtitle, Icon }) => (
                <li key={section}>
                  <a
                    href={href}
                    aria-current={activeSection === section ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(section, tabId, anchorId);
                    }}
                    className="group flex items-center justify-between md:inline-flex gap-3 px-2.5 py-2.5 md:px-0 md:py-1 rounded-[max(0px,calc(var(--radius)+4px-6px))] md:rounded-none hover:bg-muted/70 md:hover:bg-transparent text-muted-foreground hover:text-foreground aria-[current=location]:text-foreground aria-[current=location]:font-medium max-md:aria-[current=location]:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="md:hidden flex items-center justify-center w-7 h-7 rounded-(--radius) bg-muted/80 border border-border text-primary shrink-0">
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span className="flex flex-col">
                        <span className="text-foreground md:text-inherit text-[13px] md:text-xs font-medium md:font-normal">
                          <span className="md:hidden">{mobileTitle}</span>
                          <span className="hidden md:inline">{desktopLabel}</span>
                        </span>
                        <span className="md:hidden text-[11px] text-muted-foreground font-normal">
                          {mobileSubtitle}
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="md:hidden w-3.5 h-3.5 text-muted-foreground/70 group-hover:text-foreground transition-colors" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            {/* Mobile Popover Footer */}
            <div className="md:hidden mt-1.5 pt-2 px-2 pb-1 border-t border-border flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>v2.4.0 · Air-gapped</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  setShowShortcuts(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-(--radius) border border-border bg-muted/50 hover:bg-muted text-foreground transition-colors cursor-pointer"
              >
                <Command className="w-3 h-3" aria-hidden="true" />
                <span>Shortcuts</span>
              </button>
            </div>
          </div>
        </nav>

        {/* Right Actions */}
        <div className="order-2 md:order-3 flex items-center gap-2">
          {/* Keyboard Shortcuts Trigger Button */}
          <button
            type="button"
            onClick={() => setShowShortcuts(true)}
            className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-mono text-muted-foreground hover:text-foreground rounded-(--radius) border border-border bg-card hover:bg-muted transition-colors cursor-pointer"
            title="Keyboard shortcuts"
            aria-label="View keyboard shortcuts"
          >
            <Command className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Shortcuts</span>
          </button>

          {/* Theme Switcher Button */}
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="h-8 w-8 rounded-(--radius) border-border bg-card hover:bg-muted cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-muted-foreground transition-colors" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-muted-foreground transition-colors" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Shortcuts Modal */}
      <Dialog
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
        title="Keyboard Shortcuts"
        description="Hardware-speed hotkeys for credential operations"
        maxWidth="max-w-md"
      >
        <div className="space-y-3 pt-1 text-xs font-sans">
          {/* Generation & Visibility */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-muted-foreground tracking-wider block px-0.5">
              Generation &amp; Visibility
            </span>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Generate new credential</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">Space</kbd>
                <span className="text-muted-foreground">or</span>
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">R</kbd>
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Toggle character masking</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">M</kbd>
              </div>
            </div>
          </div>

          {/* Length & Sizing */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-muted-foreground tracking-wider block px-0.5">
              Length &amp; Sizing
            </span>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <div className="flex items-center gap-2">
                <span className="text-foreground">Focus length input</span>
                <span className="text-[10px] text-muted-foreground font-mono bg-muted/60 px-1 py-0.2 rounded-[max(0px,calc(var(--radius)-2px))]">Password &amp; Batch only</span>
              </div>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">/</kbd>
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <div className="flex items-center gap-2">
                <span className="text-foreground">Adjust length / count</span>
              </div>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">+</kbd>
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">-</kbd>
              </div>
            </div>
          </div>

          {/* Character Sets (Password & Batch Generator) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-medium text-muted-foreground tracking-wider">
                Character Sets
              </span>
              <span className="text-[10px] text-muted-foreground font-mono bg-muted/60 px-1 py-0.2 rounded-[max(0px,calc(var(--radius)-2px))]">
                Password &amp; Batch only
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Toggle uppercase letters</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">U</kbd>
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Toggle lowercase letters</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">L</kbd>
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Toggle numbers</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">N</kbd>
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Toggle special symbols</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">S</kbd>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-muted-foreground tracking-wider block px-0.5">
              Navigation
            </span>
            <div className="flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/40 border border-border">
              <span className="text-foreground">Switch tabs</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">1</kbd>
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">2</kbd>
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">3</kbd>
                <kbd className="px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-foreground">4</kbd>
              </div>
            </div>
          </div>
        </div>
      </Dialog>
    </header>
  );
};

export const Header = React.memo(HeaderComponent);
Header.displayName = 'Header';
