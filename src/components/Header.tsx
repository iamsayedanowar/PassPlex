import React, { useState, useEffect } from 'react';
import { useTheme } from '@/context/useTheme';
import { Moon, Sun, Lock, Command, Menu, X, ShieldCheck } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';

interface HeaderProps {
  onSelectTab?: (tabId: string) => void;
}

const HeaderComponent: React.FC<HeaderProps> = ({
  onSelectTab,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (tabId?: string, anchorId?: string) => {
    setMobileMenuOpen(false);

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

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 group cursor-pointer"
            aria-label="PassPlex Home — Cryptographic Password Generator"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-[var(--radius)] bg-primary text-primary-foreground shadow-2xs">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-base tracking-tight text-foreground font-sans">
                Pass<span className="text-primary font-normal">Plex</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-muted/70 border border-border">
                <ShieldCheck className="w-3 h-3 text-primary" aria-hidden="true" />
                <span>v2.4.0</span>
              </span>
            </div>
          </a>
        </div>

        {/* Center Navigation Links with crawlable anchors */}
        <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-6 text-xs text-muted-foreground font-sans">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('generator');
            }}
            className="hover:text-foreground transition-colors cursor-pointer"
          >
            Studio
          </a>
          <a
            href="#architecture"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(undefined, 'architecture');
            }}
            className="hover:text-foreground transition-colors cursor-pointer"
          >
            Architecture
          </a>
          <a
            href="#faq"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(undefined, 'faq');
            }}
            className="hover:text-foreground transition-colors cursor-pointer"
          >
            FAQ
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Keyboard Shortcuts Trigger Button */}
          <button
            onClick={() => setShowShortcuts(true)}
            className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-mono text-muted-foreground hover:text-foreground rounded-[var(--radius)] border border-border bg-card hover:bg-muted transition-colors cursor-pointer"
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
            className="h-8 w-8 rounded-[var(--radius)] border-border bg-card hover:bg-muted cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-muted-foreground transition-colors" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-muted-foreground transition-colors" aria-hidden="true" />
            )}
          </Button>

          {/* Mobile Menu Toggle Button */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            className="md:hidden h-8 w-8 rounded-[var(--radius)] border-border bg-card cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {/* Mobile Backdrop & Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-14 bg-background/60 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav"
            aria-label="Mobile Navigation"
            className="md:hidden absolute top-full left-0 right-0 w-full border-b border-border bg-card px-4 py-3 space-y-2 text-xs font-sans shadow-lg animate-fade-in"
          >
            <div className="flex flex-col gap-1">
              <a
                href="#studio"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('generator');
                }}
                className="text-left px-2.5 py-2 rounded-[max(0px,calc(var(--radius)-4px))] hover:bg-muted text-foreground cursor-pointer block"
              >
                Credential Studio
              </a>
              <a
                href="#architecture"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(undefined, 'architecture');
                }}
                className="text-left px-2.5 py-2 rounded-[max(0px,calc(var(--radius)-4px))] hover:bg-muted text-foreground cursor-pointer block"
              >
                Cryptographic Architecture
              </a>
              <a
                href="#faq"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(undefined, 'faq');
                }}
                className="text-left px-2.5 py-2 rounded-[max(0px,calc(var(--radius)-4px))] hover:bg-muted text-foreground cursor-pointer block"
              >
                Frequently Asked Questions
              </a>
            </div>
          </nav>
        </>
      )}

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
