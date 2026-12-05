import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  generateBatch,
  GeneratorOptions,
} from '@/lib/crypto';
import { analyzePassword } from '@/lib/analysis';
import { GeneratorControls } from './GeneratorControls';
import { Button } from './ui/button';
import {
  Copy,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  FileText,
  FileSpreadsheet,
  FileBraces,
} from 'lucide-react';

interface BulkGeneratorProps {
  baseOptions: GeneratorOptions;
}

export const BulkGenerator: React.FC<BulkGeneratorProps> = ({ baseOptions }) => {
  const [options, setOptions] = useState<GeneratorOptions>(baseOptions);
  const [error, setError] = useState<string | undefined>(undefined);
  const [count, setCount] = useState<number>(10);
  const [passwords, setPasswords] = useState<string[]>(() => {
    return generateBatch(10, baseOptions).passwords;
  });
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [showMask, setShowMask] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = React.useRef<string>('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const analyzedBatch = useMemo(() => {
    return passwords.map((p) => {
      const a = analyzePassword(p);
      return {
        password: p,
        length: p.length,
        entropy: a.entropy,
        strengthLevel: a.strengthLevel,
      };
    });
  }, [passwords]);

  const avgEntropy = useMemo(() => {
    if (analyzedBatch.length === 0) return 0;
    const total = analyzedBatch.reduce((sum, item) => sum + item.entropy, 0);
    return Number((total / analyzedBatch.length).toFixed(1));
  }, [analyzedBatch]);

  const runGeneration = useCallback((targetCount: number, targetOpts: GeneratorOptions) => {
    const result = generateBatch(targetCount, targetOpts);
    if (result.error) {
      setError(result.error);
      setPasswords([]);
    } else {
      setError(undefined);
      setPasswords(result.passwords);
    }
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
        runGeneration(count, updated);
        return updated;
      });
    },
    [count, runGeneration]
  );

  const generateBulk = useCallback(() => {
    runGeneration(count, options);
  }, [count, options, runGeneration]);

  // Keyboard shortcut listener for space/r (generate batch) and m (toggle masking)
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
        if (e.key === 'r' || e.key === 'R' || e.key === ' ') {
          e.preventDefault();
          generateBulk();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setShowMask((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generateBulk]);

  const handleCountChange = (newCount: number) => {
    if (count === newCount) return;
    setCount(newCount);
    runGeneration(newCount, options);
  };

  const handleCopyAll = async () => {
    if (passwords.length === 0) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);

    let msg = `All ${passwords.length} credentials copied to clipboard`;
    if (msg === lastAnnouncementRef.current) msg += '\u00A0';
    lastAnnouncementRef.current = msg;

    try {
      await navigator.clipboard.writeText(passwords.join('\n'));
      setCopiedAll(true);
      setAnnouncement(msg);
      copyTimerRef.current = setTimeout(() => {
        setCopiedAll(false);
        setAnnouncement('');
      }, 1600);
    } catch { }
  };

  const handleCopySingle = async (pwd: string, index: number) => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);

    let msg = `Credential ${index + 1} copied to clipboard`;
    if (msg === lastAnnouncementRef.current) msg += '\u00A0';
    lastAnnouncementRef.current = msg;

    try {
      await navigator.clipboard.writeText(pwd);
      setCopiedIndex(index);
      setAnnouncement(msg);
      copyTimerRef.current = setTimeout(() => {
        setCopiedIndex(null);
        setAnnouncement('');
      }, 1400);
    } catch { }
  };

  const handleDownloadTxt = () => {
    if (passwords.length === 0) return;
    const element = document.createElement('a');
    const file = new Blob([passwords.join('\n')], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `passplex-batch-${passwords.length}-${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadCsv = () => {
    if (passwords.length === 0) return;
    const header = 'Index,Password,Length,EntropyBits,Strength\n';
    const rows = analyzedBatch
      .map((item, i) => `${i + 1},"${item.password}",${item.length},${item.entropy},"${item.strengthLevel}"`)
      .join('\n');
    const element = document.createElement('a');
    const file = new Blob([header + rows], { type: 'text/csv' });
    element.href = URL.createObjectURL(file);
    element.download = `passplex-batch-${passwords.length}-${Date.now()}.csv`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadJson = () => {
    if (passwords.length === 0) return;
    const data = analyzedBatch.map((item, i) => ({
      index: i + 1,
      password: item.password,
      length: item.length,
      entropy: item.entropy,
      strength: item.strengthLevel,
    }));
    const element = document.createElement('a');
    const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `passplex-batch-${passwords.length}-${Date.now()}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const countOptions = [5, 10, 25, 50, 100];

  return (
    <div className="space-y-5 font-sans">
      {/* Screen reader live announcement */}
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      {/* Configuration Controls */}
      <GeneratorControls
        options={options}
        onOptionsChange={handleOptionsChange}
      />

      <div className="border-t border-border" />

      {/* Constraint Error Alert */}
      {error && (
        <div className="p-3 rounded-[var(--radius)] bg-destructive/10 border border-destructive/20 text-destructive text-xs font-mono" role="alert">
          {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">Batch size:</span>
          <div className="flex items-center gap-1.5">
            {countOptions.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleCountChange(c)}
                className={`inline-flex items-center justify-center px-2.5 py-1 rounded-[max(0px,calc(var(--radius)-1px))] text-xs font-mono transition-colors cursor-pointer border tabular-nums ${count === c
                  ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-muted'
                  }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadTxt}
            disabled={passwords.length === 0}
            className="h-8 text-xs cursor-pointer gap-1"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>.TXT</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadCsv}
            disabled={passwords.length === 0}
            className="h-8 text-xs cursor-pointer gap-1"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>.CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadJson}
            disabled={passwords.length === 0}
            className="h-8 text-xs cursor-pointer gap-1"
          >
            <FileBraces className="w-3.5 h-3.5" aria-hidden="true" />
            <span>.JSON</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowMask(!showMask)}
            aria-label={showMask ? 'Reveal passwords' : 'Mask passwords'}
            className="h-8 text-xs cursor-pointer gap-1"
          >
            {showMask ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{showMask ? 'Reveal' : 'Mask'}</span>
          </Button>
        </div>
      </div>

      {/* Primary Actions: Generate & Copy All */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="default"
          onClick={generateBulk}
          className="flex-1 h-10 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Generate batch passwords</span>
        </Button>

        <Button
          type="button"
          variant="default"
          size="default"
          onClick={handleCopyAll}
          disabled={passwords.length === 0}
          aria-label={copiedAll ? 'Copied all passwords' : 'Copy all passwords'}
          className="h-10 px-3 sm:px-4 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-xs"
        >
          {copiedAll ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{copiedAll ? 'Copied all' : 'Copy all'}</span>
        </Button>
      </div>

      {/* Password List */}
      <div className="rounded-[var(--radius)] border border-border bg-card divide-y divide-border overflow-hidden">
        <div className="max-h-80 overflow-y-auto">
          {passwords.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground font-mono">
              {error
                ? 'No credentials generated due to configuration constraints.'
                : 'Click "Generate batch passwords" to produce credentials.'}
            </div>
          ) : (
            passwords.map((pwd, idx) => {
              const isCopied = copiedIndex === idx;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between px-3.5 py-2 hover:bg-muted/30 transition-colors text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-muted-foreground text-[11px] w-6 text-right shrink-0 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="font-mono text-foreground truncate select-all">
                      {showMask ? '•'.repeat(pwd.length) : pwd}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={() => handleCopySingle(pwd, idx)}
                      aria-label={isCopied ? `Credential ${idx + 1} copied` : `Copy credential ${idx + 1}`}
                      title={isCopied ? 'Copied' : 'Copy'}
                      className="p-1 text-muted-foreground hover:text-foreground rounded-[max(0px,calc(var(--radius)-1px))] transition-colors cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Entropy summary */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
        <span className="tabular-nums font-mono text-muted-foreground">
          Average batch entropy: <span className="text-foreground font-medium">{avgEntropy} bits</span>
        </span>
      </div>
    </div>
  );
};
