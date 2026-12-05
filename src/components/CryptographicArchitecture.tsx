import React, { useState } from 'react';
import { CheckCircle2, XCircle, ShieldCheck, Binary, Calculator, EyeOff } from 'lucide-react';
import { Card } from './ui/card';
import { Slider } from './ui/slider';

const CryptographicArchitectureComponent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'modulo' | 'entropy' | 'csprng' | 'telemetry'>('modulo');
  const [poolSize, setPoolSize] = useState<number>(94);
  const [testLength, setTestLength] = useState<number>(16);

  // Shannon entropy in bits: H = L * log2(R)
  const calculatedEntropy = Math.round(testLength * (Math.log(poolSize) / Math.log(2)));

  return (
    <section id="architecture" className="pt-8 sm:pt-12 pb-6 space-y-5 scroll-mt-20 content-visibility-auto">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono text-muted-foreground bg-muted/60 border border-border rounded-[var(--radius)]">
          <span>Cryptographic specifications</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground font-sans">
          Cryptographic architecture &amp; mathematical proofs
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Conventional online generators rely on pseudo-random functions (<code className="font-mono text-foreground">Math.random()</code>) and naive modulo arithmetic that leak statistical patterns. PassPlex applies unbiased rejection sampling over OS kernel hardware entropy to guarantee mathematical uniformity.
        </p>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Cryptographic Specifications" className="grid grid-cols-2 md:grid-cols-4 gap-1 rounded-[var(--radius)] border border-border bg-muted/40 p-1 font-mono text-xs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'modulo'}
          aria-controls="panel-modulo"
          id="tab-modulo"
          onClick={() => setActiveTab('modulo')}
          className={`flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer rounded-[max(0px,calc(var(--radius)-4px))] ${activeTab === 'modulo'
            ? 'bg-card text-primary border border-border font-medium shadow-xs'
            : 'text-muted-foreground hover:text-foreground hover:bg-card/40'
            }`}
        >
          <Binary className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Zero modulo bias</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'csprng'}
          aria-controls="panel-csprng"
          id="tab-csprng"
          onClick={() => setActiveTab('csprng')}
          className={`flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer rounded-[max(0px,calc(var(--radius)-4px))] ${activeTab === 'csprng'
            ? 'bg-card text-primary border border-border font-medium shadow-xs'
            : 'text-muted-foreground hover:text-foreground hover:bg-card/40'
            }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Web Crypto CSPRNG</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'entropy'}
          aria-controls="panel-entropy"
          id="tab-entropy"
          onClick={() => setActiveTab('entropy')}
          className={`flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer rounded-[max(0px,calc(var(--radius)-4px))] ${activeTab === 'entropy'
            ? 'bg-card text-primary border border-border font-medium shadow-xs'
            : 'text-muted-foreground hover:text-foreground hover:bg-card/40'
            }`}
        >
          <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Shannon entropy</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'telemetry'}
          aria-controls="panel-telemetry"
          id="tab-telemetry"
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer rounded-[max(0px,calc(var(--radius)-4px))] ${activeTab === 'telemetry'
            ? 'bg-card text-primary border border-border font-medium shadow-xs'
            : 'text-muted-foreground hover:text-foreground hover:bg-card/40'
            }`}
        >
          <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Zero telemetry</span>
        </button>
      </div>

      {/* Tab 1: Zero Modulo Bias */}
      {activeTab === 'modulo' && (
        <div id="panel-modulo" role="tabpanel" aria-labelledby="tab-modulo">
          <Card className="border-border bg-card p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-3 font-sans text-xs sm:text-sm">
                <h3 className="text-base font-medium text-foreground">
                  The modulo bias vulnerability
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  When a generator maps random numbers using naive modulo arithmetic (<code className="font-mono text-foreground">randomUint32 % pool.length</code>), probability distributions become skewed:
                </p>
                <div className="p-3 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/50 border border-border font-mono text-xs text-foreground select-all">
                  index = randomUint32 % pool.length; // Biased modulo operation
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Because 2<sup>32</sup> (4,294,967,296) is not evenly divisible by 94 (remainder 68), the first 68 characters in the pool receive an unfair slice of probability. Over large samples, this statistical skew creates predictable frequency patterns that GPU brute-force rigs exploit to crack passwords faster.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-border text-foreground font-medium">
                    <span>Rejection sampling implementation</span>
                    <span className="text-primary">Uniform curve</span>
                  </div>
                  <div className="space-y-1.5 text-muted-foreground">
                    <p>1. Compute maximum unbiased ceiling:</p>
                    <div className="p-2 rounded-[max(0px,calc(var(--radius)-2px))] bg-muted/80 text-foreground font-mono">
                      limit = 2^32 - (2^32 % pool.length)
                    </div>
                    <p>2. Sample 32-bit unsigned integers from hardware CSPRNG.</p>
                    <p>3. If value &ge; limit, discard and re-sample.</p>
                    <p>4. Exact flat uniform probability: P(c) = 1 / N.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-3 rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-card space-y-1">
                    <div className="flex items-center gap-1.5 text-rose-500 font-medium">
                      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Naive modulo</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Uneven distribution. Character frequency skew creates statistical shortcuts for attack clusters.
                    </p>
                  </div>

                  <div className="p-3 rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-card space-y-1">
                    <div className="flex items-center gap-1.5 text-primary font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Rejection sampling</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Zero statistical bias. Every character in the pool has an exact identical probability: P(c) = 1/N.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Web Crypto CSPRNG */}
      {activeTab === 'csprng' && (
        <div id="panel-csprng" role="tabpanel" aria-labelledby="tab-csprng">
          <Card className="border-border bg-card p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start font-sans text-xs sm:text-sm">
              <div className="space-y-3">
                <h3 className="text-base font-medium text-foreground">
                  OS hardware entropy vs pseudo-random math
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  JavaScript's built-in <code className="font-mono text-foreground">Math.random()</code> is pseudo-random and deterministic (typically based on xorshift128+). An observer monitoring partial generator output can reconstruct the algorithm's internal seed and predict upcoming credentials.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  PassPlex exclusively invokes <code className="font-mono text-foreground">window.crypto.getRandomValues()</code>, accessing kernel-level hardware entropy sources:
                </p>
                <ul className="space-y-1.5 text-muted-foreground list-disc pl-4 text-xs font-mono">
                  <li>Linux/macOS: /dev/urandom and getrandom() system calls</li>
                  <li>Windows: BCryptGenRandom API</li>
                  <li>CPU instruction: RDRAND hardware thermal noise</li>
                </ul>
              </div>

              <div className="rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 p-4 font-mono text-xs space-y-3">
                <div className="font-medium text-foreground pb-2 border-b border-border flex items-center justify-between">
                  <span>Hardware entropy sampler</span>
                  <span className="text-muted-foreground text-[10px]">Zero PRNG seed</span>
                </div>
                <pre className="p-3 rounded-[max(0px,calc(var(--radius)-2px))] bg-muted/60 text-foreground overflow-x-auto text-[11px] leading-relaxed select-all">
                  {`export function getSecureRandomUint32(): number {
  const buffer = new Uint32Array(1);
  window.crypto.getRandomValues(buffer);
  return buffer[0];
}`}
                </pre>
                <p className="text-[11px] text-muted-foreground">
                  No seed is ever created or cached. Every integer comes directly from hardware entropy.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Shannon Entropy Math */}
      {activeTab === 'entropy' && (
        <div id="panel-entropy" role="tabpanel" aria-labelledby="tab-entropy">
          <Card className="border-border bg-card p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start font-sans text-xs sm:text-sm">
              <div className="space-y-3">
                <h3 className="text-base font-medium text-foreground">
                  Shannon entropy formulation
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Entropy (H) represents the mathematical measure of unpredictability in bits. Each additional bit doubles the brute-force search space (2<sup>H</sup> combinations).
                </p>
                <div className="p-3 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/50 border border-border font-mono text-xs space-y-1 text-foreground tabular-nums">
                  <div>L = Length ({testLength} chars)</div>
                  <div>R = Pool size ({poolSize} chars)</div>
                  <div className="font-semibold text-primary">H = L · log₂(R) = {calculatedEntropy} bits</div>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  NIST SP 800-63B recommends at least 64 bits for personal accounts and 112+ bits for administrative infrastructure and encryption keys.
                </p>
              </div>

              {/* Interactive Simulator */}
              <div className="rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 p-4 font-mono text-xs space-y-3">
                <div className="font-medium text-foreground pb-2 border-b border-border flex items-center justify-between">
                  <span>Live entropy calculator</span>
                  <span className="text-primary tabular-nums font-semibold">{calculatedEntropy} bits</span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-muted-foreground text-[11px]">
                    <span>Character pool (R):</span>
                    <span className="text-foreground tabular-nums">{poolSize}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center text-[11px] sm:text-[10px]">
                    <button
                      type="button"
                      onClick={() => setPoolSize(10)}
                      className={`p-2 sm:p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] border transition-colors cursor-pointer ${poolSize === 10 ? 'bg-primary text-primary-foreground border-primary font-medium' : 'bg-card text-muted-foreground border-border hover:text-foreground'}`}
                    >
                      Digits (10)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoolSize(62)}
                      className={`p-2 sm:p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] border transition-colors cursor-pointer ${poolSize === 62 ? 'bg-primary text-primary-foreground border-primary font-medium' : 'bg-card text-muted-foreground border-border hover:text-foreground'}`}
                    >
                      Alphanumeric (62)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoolSize(94)}
                      className={`p-2 sm:p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] border transition-colors cursor-pointer ${poolSize === 94 ? 'bg-primary text-primary-foreground border-primary font-medium' : 'bg-card text-muted-foreground border-border hover:text-foreground'}`}
                    >
                      ASCII (94)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoolSize(7776)}
                      className={`p-2 sm:p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] border transition-colors cursor-pointer ${poolSize === 7776 ? 'bg-primary text-primary-foreground border-primary font-medium' : 'bg-card text-muted-foreground border-border hover:text-foreground'}`}
                    >
                      Diceware (7,776)
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-muted-foreground text-[11px]">
                    <span>Length (L):</span>
                    <span className="text-foreground tabular-nums">{testLength}</span>
                  </div>
                  <Slider
                    min={4}
                    max={64}
                    value={testLength}
                    onValueChange={(val) => setTestLength(val)}
                    ariaLabel="Password length (L)"
                  />
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Key permutations:</span>
                  <span className="font-mono text-foreground tabular-nums">~2<sup>{calculatedEntropy}</sup></span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 4: Zero Telemetry */}
      {activeTab === 'telemetry' && (
        <div id="panel-telemetry" role="tabpanel" aria-labelledby="tab-telemetry">
          <Card className="border-border bg-card p-5 sm:p-6 space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start font-sans text-xs sm:text-sm">
              <div className="space-y-3">
                <h3 className="text-base font-medium text-foreground">
                  Zero telemetry and local execution guarantee
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  PassPlex has zero backend APIs, zero tracking beacons, zero analytics, and zero third-party telemetry scripts.
                </p>
                <div className="space-y-2 text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Ephemeral state: Passwords exist solely in React memory and are purged on tab close or refresh.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>No credential storage: Only non-sensitive display preferences (theme) are retained in local storage.</span>
                  </div>
                </div>
              </div>

              <div className="rounded-[max(0px,calc(var(--radius)-4px))] border border-border bg-muted/20 p-4 font-mono text-xs space-y-3">
                <div className="font-medium text-foreground pb-2 border-b border-border flex items-center justify-between">
                  <span>Verification procedure</span>
                  <span className="text-muted-foreground text-[10px]">Independent audit</span>
                </div>
                <ol className="list-decimal pl-4 space-y-1.5 text-muted-foreground text-[11px] leading-relaxed">
                  <li>Open browser Developer Tools (F12).</li>
                  <li>Select the <strong>Network</strong> tab.</li>
                  <li>Filter by <code>Fetch / XHR</code>.</li>
                  <li>Generate passwords, switch tabs, and copy credentials.</li>
                  <li>Verify that 0 network requests leave your machine.</li>
                </ol>
              </div>
            </div>
          </Card>
        </div>
      )}
    </section>
  );
};

export const CryptographicArchitecture = React.memo(CryptographicArchitectureComponent);
CryptographicArchitecture.displayName = 'CryptographicArchitecture';
