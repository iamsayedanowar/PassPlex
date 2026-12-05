import React from 'react';
import { Lock, Copyright } from 'lucide-react';

interface FooterProps {
  onSelectTab?: (tabId: string) => void;
}

const currentYear = new Date().getFullYear();

const FooterComponent: React.FC<FooterProps> = ({ onSelectTab }) => {
  const handleNav = (tabId?: string, anchorId?: string) => {
    if (tabId && onSelectTab) {
      onSelectTab(tabId);
    }
    if (anchorId) {
      const el = document.getElementById(anchorId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      const el = document.getElementById('studio');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="mt-16 sm:mt-24 border-t border-border bg-card/60 pt-10 pb-8 text-xs text-muted-foreground transition-colors font-sans content-visibility-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-[var(--radius)] bg-primary text-primary-foreground">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <span className="text-foreground font-semibold text-base tracking-tight">
                Pass<span className="text-primary font-normal">Plex</span>
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Client-side cryptographic random password generator. Built with kernel-level hardware entropy, zero modulo bias, and zero network transmission.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius)] bg-muted/60 text-muted-foreground border border-border font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Air-gapped &amp; 100% Private</span>
            </div>
          </div>

          {/* Col 2: Password Generator Tools */}
          <div className="space-y-2">
            <div className="font-medium text-foreground text-xs font-sans">
              Tools
            </div>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li>
                <a
                  href="#studio"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('generator');
                  }}
                  className="hover:text-foreground transition-colors cursor-pointer block"
                >
                  Password
                </a>
              </li>
              <li>
                <a
                  href="#studio"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('passphrase');
                  }}
                  className="hover:text-foreground transition-colors cursor-pointer block"
                >
                  Passphrase
                </a>
              </li>
              <li>
                <a
                  href="#studio"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('bulk');
                  }}
                  className="hover:text-foreground transition-colors cursor-pointer block"
                >
                  Batch
                </a>
              </li>
              <li>
                <a
                  href="#studio"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('auditor');
                  }}
                  className="hover:text-foreground transition-colors cursor-pointer block"
                >
                  Auditor
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Architecture & FAQ */}
          <div className="space-y-2">
            <div className="font-medium text-foreground text-xs font-sans">
              Docs
            </div>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li>
                <a
                  href="#architecture"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(undefined, 'architecture');
                  }}
                  className="hover:text-foreground transition-colors cursor-pointer block"
                >
                  Architecture
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(undefined, 'faq');
                  }}
                  className="hover:text-foreground transition-colors cursor-pointer block"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-muted-foreground font-mono">
          <div className="flex items-center gap-1">
            <Copyright className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
            <span>
              {currentYear} PassPlex · Built by{' '}
              <a
                href="https://sayedanowar.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:underline underline-offset-2 transition-colors"
              >
                Sayed Anowar
              </a>
            </span>
          </div>

          <a
            href="https://github.com/iamsayedanowar/PassPlex"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-foreground hover:underline underline-offset-2 transition-colors cursor-pointer"
          >
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export const Footer = React.memo(FooterComponent);
Footer.displayName = 'Footer';
