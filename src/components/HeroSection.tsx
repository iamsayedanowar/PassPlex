import React from 'react';

const HeroSectionComponent: React.FC = () => {
  return (
    <section className="pt-8 sm:pt-14 pb-4 sm:pb-8">
      <div className="space-y-6">
        {/* Specification pill */}
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[var(--radius)] text-xs font-mono text-muted-foreground bg-muted/50 border border-border">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
          <span>Hardware entropy · Zero telemetry</span>
        </div>

        {/* Headline & Value Proposition */}
        <div className="space-y-4 max-w-4xl">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
            Cryptographically Strong Passwords{' '}
            <span className="text-primary underline decoration-primary/50 decoration-[3px] sm:decoration-[4px] underline-offset-[6px] sm:underline-offset-8">
              That Never Leave Your Device
            </span>
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-sans">
            PassPlex generates mathematically uniform credentials using kernel hardware entropy (<abbr title="Cryptographically Secure Pseudo-Random Number Generator" className="no-underline text-foreground font-mono">CSPRNG</abbr>) and unbiased rejection sampling. Built for developers, security architects, and sysadmins requiring provable unpredictability with zero network transmission.
          </p>

          {/* <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="#studio"
              className="inline-flex items-center justify-center h-9 px-4 rounded-[var(--radius)] bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
            >
              Launch Studio
            </a>
            <a
              href="#architecture"
              className="inline-flex items-center justify-center h-9 px-4 rounded-[var(--radius)] border border-border bg-card hover:bg-muted text-foreground text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Inspect Proofs
            </a>
          </div> */}
        </div>
      </div>
    </section>
  );
};

export const HeroSection = React.memo(HeroSectionComponent);
HeroSection.displayName = 'HeroSection';
