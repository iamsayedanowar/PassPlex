import React, { useState, useMemo, useEffect } from 'react';
import {
  analyzePassword,
  SecurityAnalysis as SecurityAnalysisType,
  COMMON_BREACHED_PATTERNS,
} from '@/lib/analysis';
import { StrengthBar } from './StrengthBar';
import { SecurityAnalysis } from './SecurityAnalysis';
import { Card, CardContent } from './ui/card';
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Lightbulb,
} from 'lucide-react';

const PasswordAuditorComponent: React.FC = () => {
  const [testPassword, setTestPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(true);

  const analysis: SecurityAnalysisType = useMemo(() => {
    return analyzePassword(testPassword);
  }, [testPassword]);

  const isKnownBreached = useMemo(() => {
    if (!testPassword) return false;
    const lower = testPassword.toLowerCase().trim();
    return COMMON_BREACHED_PATTERNS.has(lower);
  }, [testPassword]);

  const hasWeaknesses = analysis.warnings.length > 0;
  const hasRecommendations = analysis.suggestions.length > 0;

  // Keyboard shortcut listener for m (toggle masking)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInputFocused =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        activeTag === 'select' ||
        Boolean((document.activeElement as HTMLElement)?.isContentEditable);
      const isModalOpen = Boolean(document.querySelector('[role="dialog"]'));

      if (!isInputFocused && !isModalOpen) {
        if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setShowPassword((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="space-y-6 font-sans">
      <Card className="border-border bg-card">
        <CardContent className="p-4 sm:p-6 space-y-4 font-sans">
          {/* Description */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <label htmlFor="auditor-input" className="font-medium text-foreground block">
                Offline security auditor
              </label>
              <p className="text-muted-foreground mt-0.5">
                Evaluate any password against Shannon entropy models, vulnerability heuristic scans, and leaked dictionaries. Executed 100% locally in your browser.
              </p>
            </div>
          </div>

          {/* Input Field */}
          <div className="space-y-1.5">
            <div className="relative flex items-center rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 focus-within:border-primary/60 transition-colors">
              <input
                id="auditor-input"
                type={showPassword ? 'text' : 'password'}
                value={testPassword}
                onChange={(e) => setTestPassword(e.target.value)}
                placeholder="Type or paste a password to audit..."
                className="w-full bg-transparent px-3.5 py-2.5 font-mono text-sm text-foreground outline-none border-none placeholder:text-muted-foreground/40 select-all"
                autoComplete="off"
                spellCheck="false"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-2 mr-1 text-muted-foreground hover:text-foreground rounded-[max(0px,calc(var(--radius)-6px))] transition-colors cursor-pointer"
                aria-label={showPassword ? 'Mask password' : 'Reveal password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Known Breach Warning */}
          {isKnownBreached && (
            <div className="p-3 rounded-[max(0px,calc(var(--radius)-4px))] text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-start gap-2.5 animate-fade-in" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <span className="font-medium">Found in common leaked credential wordlists</span>
                <p className="text-[11px] opacity-90 leading-relaxed">
                  This string appears in publicly exposed data breach dictionaries. Automated attack clusters test these dictionary entries first, rendering entropy calculations ineffective.
                </p>
              </div>
            </div>
          )}

          {/* Real-time Strength Meter & Audit Results */}
          {testPassword.length > 0 && (
            <div className="space-y-4 pt-1 animate-fade-in">
              <StrengthBar
                level={analysis.strengthLevel}
                score={analysis.strengthScore}
                entropy={analysis.entropy}
              />

              {/* Vulnerabilities & Recommendations */}
              <div className="pt-2">
                {!hasWeaknesses && !hasRecommendations ? (
                  <div className="p-3.5 rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 flex items-center gap-2.5 text-xs animate-fade-in">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span className="text-foreground font-medium">
                      No common structural security weaknesses detected; strong cryptographic baseline.
                    </span>
                  </div>
                ) : (
                  <div className={hasWeaknesses && hasRecommendations ? "grid grid-cols-1 md:grid-cols-2 gap-3" : "space-y-3"}>
                    {hasWeaknesses && (
                      <div className="p-3.5 rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 space-y-2 text-xs animate-fade-in">
                        <div className="flex items-center gap-2 font-medium text-foreground">
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                          <span>Vulnerability analysis</span>
                        </div>
                        <ul className="space-y-1.5 text-muted-foreground text-[11px]">
                          {analysis.warnings.map((warn, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-3.5 h-4 flex items-center justify-center shrink-0" aria-hidden="true">
                                <span className="w-1 h-1 rounded-full bg-amber-500" />
                              </span>
                              <span className="leading-4">{warn}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {hasRecommendations && (
                      <div className="p-3.5 rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 space-y-2 text-xs animate-fade-in">
                        <div className="flex items-center gap-2 font-medium text-foreground">
                          <Lightbulb className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                          <span>Recommendations</span>
                        </div>
                        <ul className="space-y-1.5 text-muted-foreground text-[11px]">
                          {analysis.suggestions.map((sug, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-3.5 h-4 flex items-center justify-center shrink-0" aria-hidden="true">
                                <span className="w-1 h-1 rounded-full bg-primary" />
                              </span>
                              <span className="leading-4">{sug}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Empty State */}
          {testPassword.length === 0 && (
            <div className="p-6 rounded-[max(0px,calc(var(--radius)-4px))] border border-dashed border-border text-center text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">No password entered</p>
              <p>Type or paste a string to compute its Shannon entropy and brute-force resistance.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Full Security Analysis Cards */}
      {testPassword.length > 0 && (
        <div className="space-y-3 pt-2 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-foreground">
                Cryptographic strength &amp; attack simulations
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Real-time Shannon entropy calculations and simulated brute-force resistance.
              </p>
            </div>
          </div>
          <SecurityAnalysis analysis={analysis} />
        </div>
      )}
    </div>
  );
};

export const PasswordAuditor = React.memo(PasswordAuditorComponent);
PasswordAuditor.displayName = 'PasswordAuditor';
