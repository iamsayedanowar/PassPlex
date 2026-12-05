import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FaqSectionComponent: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How can I verify that PassPlex never transmits passwords online?',
      a: 'PassPlex has zero backend endpoints, analytics scripts, or tracking cookies. You can verify this independently in seconds: open your browser Developer Tools (F12), switch to the Network tab, filter by "Fetch / XHR", and generate or audit credentials. Zero HTTP or WebSocket requests leave your device. The app operates completely air-gapped without an internet connection.',
    },
    {
      q: 'What is modulo bias and why does it matter?',
      a: 'Ordinary generators select characters using basic remainder math (rand % pool.length). Because 2³² (4,294,967,296) is rarely divisible by character pool size, remainder characters receive higher selection probabilities. Over large datasets, this statistical skew creates predictable frequency patterns that GPU cracking clusters exploit. PassPlex eliminates this vulnerability entirely through rejection sampling, guaranteeing an exact uniform probability (1/N) for every character.',
    },
    {
      q: 'Why does PassPlex use Web Crypto instead of Math.random()?',
      a: 'JavaScript Math.random() is deterministic (typically xorshift128+) and unsafe for credentials because observing partial output allows attackers to reverse-engineer generator state and predict past and future keys. The Web Crypto API taps directly into OS kernel entropy (Linux /dev/urandom, Windows BCryptGenRandom, and hardware CPU thermal jitter), guaranteeing true cryptographic unpredictability.',
    },
    {
      q: 'When should I choose a password versus a Diceware passphrase?',
      a: 'Choose a 16+ character randomized password for maximum compact entropy (~105+ bits) in password vaults, API tokens, database configs, and SSH keys. Choose a Diceware passphrase (4 to 8 random words from the EFF long wordlist) when you need a credential that is easy for humans to memorize and type accurately on mobile keyboards, such as master passwords or disk encryption.',
    },
    {
      q: 'Are generated passwords stored in memory or local storage?',
      a: 'Never. Passwords exist exclusively in temporary, volatile React component memory in your local RAM. Refreshing or closing the tab instantly purges them permanently. Only non-sensitive interface preferences, like light/dark mode, are stored in localStorage.',
    },
    {
      q: 'Can I use PassPlex when I am completely offline or air-gapped?',
      a: 'Yes. Once loaded in your browser, PassPlex requires zero internet connectivity. You can disconnect your Wi-Fi, enable airplane mode, or run it inside an air-gapped security workstation. All cryptographic algorithms run locally via your browser\'s Web Crypto API.',
    },
    {
      q: 'What is the maximum password length PassPlex supports?',
      a: 'PassPlex supports passwords up to 512 characters. This enables security architects and sysadmins to generate high-entropy disk encryption passphrases (LUKS, BitLocker), cryptographic salt strings, and root database keys.',
    },
    {
      q: 'Is PassPlex free for commercial and personal projects?',
      a: 'Yes, PassPlex is 100% free for commercial, organizational, and personal use. There are no paywalls, accounts, subscription tiers, or advertisements. All credential generation executes client-side on your own machine.',
    },
  ];

  return (
    <section id="faq" className="pt-8 sm:pt-12 pb-6 space-y-5 scroll-mt-20 content-visibility-auto">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono text-muted-foreground bg-muted/60 border border-border rounded-[var(--radius)]">
          <span>Frequently asked questions</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground font-sans">
          Security and architecture FAQ
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
          Technical explanations of PassPlex's randomness sources, cryptographic guarantees, and local security model.
        </p>
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-card divide-y divide-border overflow-hidden">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const questionId = `faq-q-${idx}`;
          const answerId = `faq-a-${idx}`;
          return (
            <div key={idx} className="transition-colors">
              <h3 className="m-0 p-0 text-inherit font-inherit">
                <button
                  type="button"
                  id={questionId}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-4.5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-muted/30 transition-colors"
                >
                  <span className="font-medium text-foreground text-xs sm:text-sm font-sans">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              {isOpen && (
                <div
                  id={answerId}
                  role="region"
                  aria-labelledby={questionId}
                  className="px-4 sm:px-4.5 pb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans border-t border-border/40 pt-3"
                >
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const FaqSection = React.memo(FaqSectionComponent);
FaqSection.displayName = 'FaqSection';
