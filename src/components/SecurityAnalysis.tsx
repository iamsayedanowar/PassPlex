import React, { useState } from 'react';
import { SecurityAnalysis as SecurityAnalysisType, getStrengthColor } from '@/lib/analysis';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Info,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Dialog } from './ui/dialog';

interface SecurityAnalysisProps {
  analysis: SecurityAnalysisType;
}

const SecurityAnalysisComponent: React.FC<SecurityAnalysisProps> = ({ analysis }) => {
  const [selectedAttackModel, setSelectedAttackModel] = useState<'offline' | 'online'>('offline');
  const [showEntropyModal, setShowEntropyModal] = useState(false);
  const [showCrackModelModal, setShowCrackModelModal] = useState(false);

  const { color } = getStrengthColor(analysis.strengthLevel);

  const crackTimeDisplay =
    selectedAttackModel === 'offline' ? analysis.crackTimeOffline : analysis.crackTimeOnline;

  return (
    <div className="space-y-3 font-sans">
      {/* 3 Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Card 1: Strength Level */}
        <Card className="border-border bg-card">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">
                Security rating
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-xl font-semibold tracking-tight ${color}`}>
                {analysis.strengthLevel}
              </span>
            </div>
            <div className="mt-2.5 w-full bg-muted/70 h-1.5 rounded-[max(0px,calc(var(--radius)-1px))] overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${analysis.strengthScore}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground flex items-center justify-between tabular-nums">
              <span>Score:</span>
              <strong className="text-foreground font-mono font-medium">{analysis.strengthScore} / 100</strong>
            </p>
          </CardContent>
        </Card>

        {/* Card 2: Password Entropy */}
        <Card className="border-border bg-card">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground font-medium">
                  Shannon entropy
                </span>
                <button
                  type="button"
                  onClick={() => setShowEntropyModal(true)}
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title="What is entropy?"
                  aria-label="What is Shannon entropy?"
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-xl font-mono font-semibold tracking-tight text-foreground">
                {analysis.entropy}
              </span>
              <span className="text-xs font-mono text-muted-foreground">bits</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground tabular-nums">
              Character pool: <strong className="text-foreground font-mono font-medium">{analysis.poolSize}</strong>
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground font-mono tabular-nums">
              Key space: 2<sup>{Math.round(analysis.entropy)}</sup> combinations
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Estimated Time to Crack */}
        <Card className="border-border bg-card">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground font-medium">
                  Estimated crack time
                </span>
                <button
                  type="button"
                  onClick={() => setShowCrackModelModal(true)}
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title="Benchmark parameters"
                  aria-label="Benchmark parameters"
                >
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-baseline gap-2 overflow-hidden">
              <span
                className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate"
                title={crackTimeDisplay}
              >
                {crackTimeDisplay}
              </span>
            </div>

            {/* Attack Model switcher */}
            <div className="mt-2.5 flex flex-col gap-1.5 text-[11px] text-muted-foreground w-full">
              <span>Attack model:</span>
              <div className="grid grid-cols-2 gap-1 w-full">
                <button
                  type="button"
                  onClick={() => setSelectedAttackModel('offline')}
                  className={`w-full py-1 px-1 rounded-[max(0px,calc(var(--radius)-2px))] transition-colors cursor-pointer text-[10px] sm:text-[10.5px] font-mono text-center whitespace-nowrap tracking-tight ${selectedAttackModel === 'offline'
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'hover:text-foreground bg-muted/60'
                    }`}
                >
                  Offline GPU (100B/s)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAttackModel('online')}
                  className={`w-full py-1 px-1 rounded-[max(0px,calc(var(--radius)-2px))] transition-colors cursor-pointer text-[10px] sm:text-[10.5px] font-mono text-center whitespace-nowrap tracking-tight ${selectedAttackModel === 'online'
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'hover:text-foreground bg-muted/60'
                    }`}
                >
                  Online Web (1k/s)
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Composition & Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Character Breakdown */}
        <Card className="border-border bg-card">
          <CardHeader className="py-3 px-4 border-b border-border">
            <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between font-sans">
              <span>Character composition</span>
              <span className="font-mono text-foreground tabular-nums">{analysis.length} total</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5 font-sans">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-500" aria-hidden="true"></span>
                <span className="text-foreground">Uppercase letters</span>
              </div>
              <span className="font-mono text-foreground tabular-nums">
                {analysis.composition.uppercase} ({analysis.length > 0 ? Math.round((analysis.composition.uppercase / analysis.length) * 100) : 0}%)
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-foreground/70" aria-hidden="true"></span>
                <span className="text-foreground">Lowercase letters</span>
              </div>
              <span className="font-mono text-foreground tabular-nums">
                {analysis.composition.lowercase} ({analysis.length > 0 ? Math.round((analysis.composition.lowercase / analysis.length) * 100) : 0}%)
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true"></span>
                <span className="text-foreground">Numbers</span>
              </div>
              <span className="font-mono text-foreground tabular-nums">
                {analysis.composition.numbers} ({analysis.length > 0 ? Math.round((analysis.composition.numbers / analysis.length) * 100) : 0}%)
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true"></span>
                <span className="text-foreground">Special symbols</span>
              </div>
              <span className="font-mono text-foreground tabular-nums">
                {analysis.composition.symbols} ({analysis.length > 0 ? Math.round((analysis.composition.symbols / analysis.length) * 100) : 0}%)
              </span>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Unique characters</span>
              <span className="font-mono text-foreground tabular-nums">
                {analysis.composition.unique} of {analysis.length}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Security Standards Checklist */}
        <Card className="border-border bg-card">
          <CardHeader className="py-3 px-4 border-b border-border">
            <CardTitle className="text-xs font-medium text-muted-foreground font-sans">
              Cryptographic checklist
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2 font-sans">
            <div className="flex items-center gap-2 text-xs">
              {analysis.checks.hasStrongLength ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
              )}
              <span className={analysis.checks.hasStrongLength ? 'text-foreground' : 'text-muted-foreground'}>
                Minimum 16+ characters (recommended)
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {analysis.checks.hasUpper && analysis.checks.hasLower ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
              )}
              <span className={analysis.checks.hasUpper && analysis.checks.hasLower ? 'text-foreground' : 'text-muted-foreground'}>
                Mixed uppercase and lowercase sets
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {analysis.checks.hasNumber ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
              )}
              <span className={analysis.checks.hasNumber ? 'text-foreground' : 'text-muted-foreground'}>
                Includes numerical digits (0–9)
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {analysis.checks.hasSymbol ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
              )}
              <span className={analysis.checks.hasSymbol ? 'text-foreground' : 'text-muted-foreground'}>
                Includes non-alphanumeric punctuation
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {analysis.checks.hasNoRepetition ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
              )}
              <span className={analysis.checks.hasNoRepetition ? 'text-foreground' : 'text-amber-500'}>
                No consecutive duplicate characters
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {analysis.checks.hasNoSequences ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
              )}
              <span className={analysis.checks.hasNoSequences ? 'text-foreground' : 'text-amber-500'}>
                No sequential alphabet or number runs
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Entropy Explanation Dialog */}
      <Dialog
        isOpen={showEntropyModal}
        onClose={() => setShowEntropyModal(false)}
        title="Shannon Entropy Formulation"
        description="How mathematical unpredictability and search spaces are measured"
        maxWidth="max-w-md"
      >
        <div className="space-y-3 pt-1 text-xs text-muted-foreground font-sans leading-relaxed">
          <p>
            Shannon entropy quantifies the theoretical unpredictability of a credential in bits:
          </p>
          <div className="p-2.5 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/60 border border-border font-mono text-xs text-foreground">
            H = L × log₂(R)
          </div>
          <p>
            Where <code className="text-foreground">L</code> is password length and <code className="text-foreground">R</code> is character pool size.
          </p>
          <p>
            Every additional bit doubles the brute-force search space (2<sup>H</sup> combinations). A 16-character password using all 94 printable ASCII characters provides ~105 bits of entropy (over 4 × 10<sup>31</sup> combinations)—requiring billions of years to crack even on dedicated supercomputing clusters.
          </p>
        </div>
      </Dialog>

      {/* Crack Model Dialog */}
      <Dialog
        isOpen={showCrackModelModal}
        onClose={() => setShowCrackModelModal(false)}
        title="Brute-Force Attack Benchmarks"
        description="Simulated attack speeds and hardware configurations"
        maxWidth="max-w-md"
      >
        <div className="space-y-3 pt-1 text-xs text-muted-foreground font-sans leading-relaxed">
          <p>
            <strong>Offline GPU Cluster (100 billion guesses/second):</strong> Simulates an adversary attacking an offline password hash (e.g. from a compromised database dump) using parallel enterprise GPU arrays without network rate-limiting.
          </p>
          <p>
            <strong>Online Web Attack (1,000 requests/second):</strong> Simulates automated credential stuffing or brute-force against a web login endpoint with minimal or bypassed rate-limiting.
          </p>
          <p>
            <strong>Astronomical Year Scale:</strong> Crack time dynamically scales from seconds through billions, trillions, googols (10<sup>100</sup>), and ducentillions of years (10<sup>309</sup> years) based on theoretical key space cardinality (2<sup>H−1</sup>).
          </p>
        </div>
      </Dialog>
    </div>
  );
};

export const SecurityAnalysis = React.memo(SecurityAnalysisComponent);
SecurityAnalysis.displayName = 'SecurityAnalysis';
