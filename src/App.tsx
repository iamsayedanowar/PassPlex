import React, { useState, useCallback, useMemo, useEffect, Suspense, lazy } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { PasswordDisplay } from '@/components/PasswordDisplay';
import { StrengthBar } from '@/components/StrengthBar';
import { GeneratorControls } from '@/components/GeneratorControls';
import { SecurityAnalysis } from '@/components/SecurityAnalysis';
import { Footer } from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabItem } from '@/components/ui/tabs';
import {
  generatePassword,
  GeneratorOptions,
  GenerationResult,
} from '@/lib/crypto';
import { analyzePassword, SecurityAnalysis as SecurityAnalysisType } from '@/lib/analysis';
import { KeyRound, FileText, Layers, Search, RefreshCw } from 'lucide-react';

// Dynamic lazy imports for non-critical tabs and below-the-fold content
const PassphraseGenerator = lazy(() =>
  import('@/components/PassphraseGenerator').then((m) => ({ default: m.PassphraseGenerator }))
);
const BulkGenerator = lazy(() =>
  import('@/components/BulkGenerator').then((m) => ({ default: m.BulkGenerator }))
);
const PasswordAuditor = lazy(() =>
  import('@/components/PasswordAuditor').then((m) => ({ default: m.PasswordAuditor }))
);
const CryptographicArchitecture = lazy(() =>
  import('@/components/CryptographicArchitecture').then((m) => ({ default: m.CryptographicArchitecture }))
);
const FaqSection = lazy(() =>
  import('@/components/FaqSection').then((m) => ({ default: m.FaqSection }))
);

const TabSkeleton: React.FC = () => (
  <div className="w-full h-64 rounded-[var(--radius)] bg-card border border-border animate-pulse p-6 space-y-4">
    <div className="h-5 bg-muted/60 rounded w-1/4" />
    <div className="h-4 bg-muted/40 rounded w-1/2" />
    <div className="h-32 bg-muted/20 rounded w-full" />
  </div>
);

const INITIAL_OPTIONS: GeneratorOptions = {
  length: 16,
  includeUppercase: true,
  includeLowercase: true,
  includeNumbers: true,
  includeSymbols: true,
  excludeChars: '',
  excludeSimilar: false,
  excludeAmbiguous: false,
  beginsWith: false,
  beginsWithType: 'uppercase',
  excludeDuplicates: false,
};

export function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('generator');
  const [options, setOptions] = useState<GeneratorOptions>(INITIAL_OPTIONS);

  const initialGenerated = useMemo(() => generatePassword(INITIAL_OPTIONS).password, []);
  const [password, setPassword] = useState<string>(initialGenerated);
  const [history, setHistory] = useState<string[]>(() => (initialGenerated ? [initialGenerated] : []));
  const [isManuallyEdited, setIsManuallyEdited] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | undefined>(undefined);

  const executeGeneration = useCallback((currentOptions: GeneratorOptions) => {
    const result: GenerationResult = generatePassword(currentOptions);
    if (result.error) {
      setGenerationError(result.error);
      if (!result.password) {
        setPassword('');
      }
    } else {
      setGenerationError(undefined);
      setPassword(result.password);
      setHistory((prev) => [result.password, ...prev.filter((p) => p !== result.password).slice(0, 9)]);
    }
    setIsManuallyEdited(false);
  }, []);

  const handleOptionsChange = useCallback(
    (newPartialOptions: Partial<GeneratorOptions>) => {
      setOptions((prev) => {
        let hasChanged = false;
        for (const [key, val] of Object.entries(newPartialOptions)) {
          if (prev[key as keyof GeneratorOptions] !== val) {
            hasChanged = true;
            break;
          }
        }
        if (!hasChanged) return prev;
        const updated = { ...prev, ...newPartialOptions };
        executeGeneration(updated);
        return updated;
      });
    },
    [executeGeneration]
  );

  const handlePasswordManualEdit = (newPassword: string) => {
    setPassword(newPassword);
    setIsManuallyEdited(true);
    setGenerationError(undefined);
  };

  const handleManualRegenerate = () => {
    executeGeneration(options);
  };

  const analysis: SecurityAnalysisType = useMemo(() => {
    return analyzePassword(password);
  }, [password]);

  const handleScrollToStudio = (targetTab?: string) => {
    if (targetTab) {
      setActiveTab(targetTab);
    }
    const el = document.getElementById('studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Keyboard shortcut listener for tab switching (1, 2, 3, 4)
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
        if (e.key === '1') {
          setActiveTab('generator');
        } else if (e.key === '2') {
          setActiveTab('passphrase');
        } else if (e.key === '3') {
          setActiveTab('bulk');
        } else if (e.key === '4') {
          setActiveTab('auditor');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const tabs: TabItem[] = [
    {
      id: 'generator',
      label: 'Password Studio',
      shortLabel: 'Password',
      icon: <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'passphrase',
      label: 'Diceware Passphrase',
      shortLabel: 'Passphrase',
      icon: <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'bulk',
      label: 'Batch Generator',
      shortLabel: 'Batch',
      icon: <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'auditor',
      label: 'Password Auditor',
      shortLabel: 'Auditor',
      icon: <Search className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors font-sans selection:bg-primary/20 selection:text-foreground">
      {/* Navigation Header */}
      <Header
        onSelectTab={(tabId) => handleScrollToStudio(tabId)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* 1. Hero Section */}
        <HeroSection />

        {/* 2. Interactive Studio Section */}
        <section id="studio" className="space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-sans">
                Credential studio
              </h2>
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              Hardware CSPRNG · Rejection sampling
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="w-full">
            <Tabs
              tabs={tabs}
              activeTab={activeTab}
              onChange={(tabId) => setActiveTab(tabId)}
            />
          </div>

          {/* Tab 1: Password Generator Studio */}
          {activeTab === 'generator' && (
            <div className="space-y-6 animate-fade-in">
              <Card className="border-border bg-card">
                <CardContent className="p-4 sm:p-6 space-y-5">
                  {/* 1. Editable Password Display */}
                  <PasswordDisplay
                    password={password}
                    isManuallyEdited={isManuallyEdited}
                    onPasswordChange={handlePasswordManualEdit}
                    onRegenerate={handleManualRegenerate}
                    error={generationError}
                    history={history}
                  />

                  {/* 2. Generate Password Button */}
                  <Button
                    type="button"
                    size="default"
                    onClick={handleManualRegenerate}
                    className="w-full h-10 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>Generate secure credential</span>
                  </Button>

                  {/* 3. Real-time Strength Meter */}
                  <StrengthBar
                    level={analysis.strengthLevel}
                    score={analysis.strengthScore}
                    entropy={analysis.entropy}
                  />

                  <div className="border-t border-border" />

                  {/* 4. Controls */}
                  <GeneratorControls
                    options={options}
                    onOptionsChange={handleOptionsChange}
                  />
                </CardContent>
              </Card>

              {/* Security Analysis Section */}
              <div className="space-y-3 pt-2">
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
            </div>
          )}

          {/* Tab 2: Passphrase Generator */}
          {activeTab === 'passphrase' && (
            <div className="animate-fade-in">
              <Card className="border-border bg-card">
                <CardContent className="p-4 sm:p-6">
                  <Suspense fallback={<TabSkeleton />}>
                    <PassphraseGenerator />
                  </Suspense>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tab 3: Bulk Generator */}
          {activeTab === 'bulk' && (
            <div className="animate-fade-in">
              <Card className="border-border bg-card">
                <CardContent className="p-4 sm:p-6">
                  <Suspense fallback={<TabSkeleton />}>
                    <BulkGenerator baseOptions={options} />
                  </Suspense>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tab 4: Auditor */}
          {activeTab === 'auditor' && (
            <div className="space-y-6 animate-fade-in">
              <Suspense fallback={<TabSkeleton />}>
                <PasswordAuditor />
              </Suspense>
            </div>
          )}
        </section>

        {/* 3. Cryptographic Architecture Section */}
        <Suspense fallback={<TabSkeleton />}>
          <CryptographicArchitecture />
        </Suspense>

        {/* 4. FAQ Section */}
        <Suspense fallback={<TabSkeleton />}>
          <FaqSection />
        </Suspense>
      </main>

      {/* Footer */}
      <Footer
        onSelectTab={(tabId) => handleScrollToStudio(tabId)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
