import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { generatePassphrase, PassphraseOptions, RANDOM_NUM_SYMBOL_SEPARATOR } from '@/lib/passphrase';
import { analyzePassword } from '@/lib/analysis';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Input } from './ui/input';
import { StrengthBar } from './StrengthBar';
import { Copy, Check, RefreshCw, Palette, Eye, EyeOff } from 'lucide-react';

const INITIAL_PASSPHRASE_OPTIONS: PassphraseOptions = {
  wordsCount: 4,
  separator: '-',
  capitalize: true,
  includeNumber: true,
};

const isUpper = (c: string) => {
  const code = c.charCodeAt(0);
  return code >= 65 && code <= 90;
};
const isLower = (c: string) => {
  const code = c.charCodeAt(0);
  return code >= 97 && code <= 122;
};
const isDigit = (c: string) => {
  const code = c.charCodeAt(0);
  return code >= 48 && code <= 57;
};

const PassphraseGeneratorComponent: React.FC = () => {
  const [options, setOptions] = useState<PassphraseOptions>(INITIAL_PASSPHRASE_OPTIONS);
  const [caseMode, setCaseMode] = useState<'title' | 'lower' | 'upper'>('title');
  const [isCustomSeparator, setIsCustomSeparator] = useState<boolean>(false);
  const [customSeparator, setCustomSeparator] = useState<string>('');

  const [passphrase, setPassphrase] = useState<string>(() => {
    return generatePassphrase(INITIAL_PASSPHRASE_OPTIONS);
  });
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedAnnouncement, setCopiedAnnouncement] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(true);
  const [syntaxHighlight, setSyntaxHighlight] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Horizontal mouse wheel scrolling for the input area
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      let delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= 100;
      if (!delta) return;

      const input = inputRef.current;
      if (container.scrollWidth > container.clientWidth) {
        container.scrollLeft += delta;
        e.preventDefault();
      } else if (input && input.scrollWidth > input.clientWidth) {
        input.scrollLeft += delta;
        e.preventDefault();
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const generateNew = useCallback(
    (opts: PassphraseOptions = options, currentCase = caseMode) => {
      let raw = generatePassphrase(opts);
      if (currentCase === 'lower') {
        raw = raw.toLowerCase();
      } else if (currentCase === 'upper') {
        raw = raw.toUpperCase();
      }
      setPassphrase(raw);
    },
    [options, caseMode]
  );

  const handleOptionChange = useCallback(
    (newOpts: Partial<PassphraseOptions>) => {
      setOptions((prev) => {
        let hasChanged = false;
        for (const [key, val] of Object.entries(newOpts)) {
          if (prev[key as keyof PassphraseOptions] !== val) {
            hasChanged = true;
            break;
          }
        }
        if (!hasChanged) return prev;
        const updated = { ...prev, ...newOpts };
        generateNew(updated, caseMode);
        return updated;
      });
    },
    [generateNew, caseMode]
  );

  const handleCaseChange = (mode: 'title' | 'lower' | 'upper') => {
    if (caseMode === mode) return;
    setCaseMode(mode);
    const updated = { ...options, capitalize: mode === 'title' };
    setOptions(updated);
    generateNew(updated, mode);
  };

  const handleCopy = async () => {
    if (!passphrase) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);

    let msg = 'Passphrase copied to clipboard';
    if (msg === lastAnnouncementRef.current) msg += '\u00A0';
    lastAnnouncementRef.current = msg;

    try {
      await navigator.clipboard.writeText(passphrase);
      setCopied(true);
      setCopiedAnnouncement(msg);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        setCopiedAnnouncement('');
      }, 1600);
    } catch { }
  };

  const analysis = useMemo(() => analyzePassword(passphrase), [passphrase]);
  const isCustomBlank = isCustomSeparator && customSeparator.trim() === '';

  // Keyboard shortcut listener for space/r (generate), m (mask), + and - (wordsCount)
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
          if (!isCustomBlank) {
            generateNew();
          }
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setShowPassword((prev) => !prev);
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          if (options.wordsCount >= 16) return;
          const next = Math.min(16, options.wordsCount + 1);
          handleOptionChange({ wordsCount: next });
        } else if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          if (options.wordsCount <= 2) return;
          const next = Math.max(2, options.wordsCount - 1);
          handleOptionChange({ wordsCount: next });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generateNew, handleOptionChange, isCustomBlank, options.wordsCount]);

  const renderSyntaxChar = (char: string, index: number) => {
    if (!showPassword) {
      return (
        <span key={index} className="text-muted-foreground select-none">
          •
        </span>
      );
    }

    if (isUpper(char)) {
      return (
        <span
          key={index}
          className="text-sky-600 dark:text-sky-400 font-medium"
          title="Uppercase"
        >
          {char}
        </span>
      );
    }
    if (isLower(char)) {
      return (
        <span key={index} className="text-foreground" title="Lowercase">
          {char}
        </span>
      );
    }
    if (isDigit(char)) {
      return (
        <span
          key={index}
          className="text-amber-600 dark:text-amber-400 font-medium"
          title="Number"
        >
          {char}
        </span>
      );
    }
    return (
      <span
        key={index}
        className="text-primary font-semibold"
        title="Separator"
      >
        {char}
      </span>
    );
  };

  const separators = [
    { label: 'Hyphen (-)', value: '-' },
    { label: 'Underscore (_)', value: '_' },
    { label: 'Space ( )', value: ' ' },
    {
      label: 'Numbers & symbols',
      value: RANDOM_NUM_SYMBOL_SEPARATOR,
      title: 'Random number and symbol (two characters) as separator',
    },
    { label: 'None', value: '' },
  ];

  return (
    <div className="space-y-5 font-sans">
      {/* Screen reader live announcement */}
      <div className="sr-only" aria-live="polite" role="status">
        {copiedAnnouncement}
      </div>

      {/* Passphrase Display Box */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs px-0.5">
          <span className="font-medium text-foreground">
            Diceware passphrase
          </span>

          <span className="font-mono text-[11px] text-muted-foreground px-2 py-0.5 rounded-[var(--radius)] bg-muted/60 border border-border tabular-nums">
            {options.wordsCount} words · {passphrase.length} chars
          </span>
        </div>

        <div className="relative rounded-[var(--radius)] border border-border bg-card focus-within:border-primary/60 transition-colors">
          <div className="flex flex-col sm:flex-row items-stretch">
            <div
              ref={containerRef}
              className="flex-1 flex items-center min-h-[52px] sm:min-h-[58px] px-3.5 sm:px-4 py-2 overflow-x-auto cursor-text no-scrollbar-desktop"
              onClick={() => {
                setIsEditing(true);
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
            >
              {syntaxHighlight && !isEditing ? (
                <div
                  className="w-full font-mono text-base sm:text-lg tracking-wide whitespace-pre overflow-x-auto select-all no-scrollbar-desktop"
                  title="Click to edit directly"
                >
                  {passphrase.length > 0 ? (
                    passphrase.split('').map(renderSyntaxChar)
                  ) : (
                    <span className="text-muted-foreground/40 font-sans text-sm">
                      No passphrase generated.
                    </span>
                  )}
                </div>
              ) : (
                <input
                  ref={inputRef}
                  type={showPassword ? 'text' : 'password'}
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  onBlur={() => setIsEditing(false)}
                  placeholder="Generated passphrase appears here..."
                  className="w-full bg-transparent font-mono text-base sm:text-lg text-foreground tracking-wide outline-none border-none p-0 focus:ring-0 select-all"
                  autoComplete="off"
                  spellCheck="false"
                  aria-label="Generated passphrase"
                />
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-1 px-3 py-1.5 sm:px-2.5 sm:py-0 border-t sm:border-t-0 sm:border-l border-border bg-muted/20">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSyntaxHighlight(!syntaxHighlight);
                    setIsEditing(false);
                  }}
                  aria-label="Toggle character coloring"
                  title={syntaxHighlight ? 'Plain view' : 'Colored character roles'}
                  className={`p-2 rounded-[max(0px,calc(var(--radius)-2px))] transition-colors cursor-pointer ${syntaxHighlight
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                >
                  <Palette className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Mask passphrase' : 'Show passphrase'}
                  title={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-[max(0px,calc(var(--radius)-2px))] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>

              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleCopy}
                disabled={!passphrase}
                className="h-8 px-3 gap-1.5 font-medium cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <Button
          type="button"
          size="default"
          onClick={() => {
            if (isCustomBlank) return;
            generateNew();
          }}
          disabled={isCustomBlank}
          className="w-full h-10 gap-2 cursor-pointer font-medium"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Generate secure passphrase</span>
        </Button>

        {/* Strength Bar */}
        <StrengthBar
          level={analysis.strengthLevel}
          score={analysis.strengthScore}
          entropy={analysis.entropy}
        />
      </div>

      <div className="border-t border-border" />

      {/* Controls */}
      <div className="space-y-4">
        {/* Word Count */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground">
              Word count
            </span>
            <span className="font-mono text-xs text-muted-foreground px-2 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] bg-muted border border-border tabular-nums">
              {options.wordsCount} words
            </span>
          </div>
          <Slider
            min={2}
            max={16}
            value={options.wordsCount}
            onValueChange={(val) => handleOptionChange({ wordsCount: val })}
            ariaLabel="Word count slider"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
            <span>2 min</span>
            <span>4–5 words recommended</span>
            <span>16 max</span>
          </div>
        </div>

        {/* Separator Chooser */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-foreground block font-sans">
            Word separator
          </label>
          <div className="flex flex-wrap gap-1.5">
            {separators.map((sep) => {
              const isSelected = !isCustomSeparator && options.separator === sep.value;
              return (
                <button
                  key={sep.value}
                  type="button"
                  onClick={() => {
                    if (isSelected) return;
                    setIsCustomSeparator(false);
                    handleOptionChange({ separator: sep.value });
                  }}
                  title={sep.title || sep.label}
                  className={`px-2.5 py-1 rounded-[max(0px,calc(var(--radius)-1px))] text-xs font-mono transition-colors cursor-pointer border ${isSelected
                    ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                    : 'bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground'
                    }`}
                >
                  {sep.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                if (isCustomSeparator) return;
                setIsCustomSeparator(true);
                if (customSeparator.trim() !== '') {
                  handleOptionChange({ separator: customSeparator });
                } else {
                  setOptions((prev) => ({ ...prev, separator: '' }));
                }
              }}
              className={`px-2.5 py-1 rounded-[max(0px,calc(var(--radius)-1px))] text-xs font-mono transition-colors cursor-pointer border ${isCustomSeparator
                ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                : 'bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground'
                }`}
            >
              Custom
            </button>
          </div>

          {isCustomSeparator && (
            <div className="pt-1">
              <Input
                type="text"
                maxLength={16}
                value={customSeparator}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 16);
                  setCustomSeparator(val);
                  if (val.trim() !== '') {
                    handleOptionChange({ separator: val });
                  } else {
                    setOptions((prev) => ({ ...prev, separator: '' }));
                  }
                }}
                placeholder="Enter custom separator"
                className="h-8 text-xs font-mono w-full bg-card border-border"
                aria-label="Custom word separator input"
                autoFocus
              />
            </div>
          )}
        </div>

        {/* Casing & Number Injection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Casing */}
          <div className="p-3 rounded-[var(--radius)] border border-border bg-card space-y-2">
            <span className="text-xs font-medium text-foreground block">
              Letter casing
            </span>
            <div className="grid grid-cols-3 gap-1 text-xs">
              <button
                type="button"
                onClick={() => handleCaseChange('title')}
                className={`p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] font-mono transition-colors cursor-pointer text-center border ${caseMode === 'title'
                  ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                  : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
                  }`}
              >
                TitleCase
              </button>
              <button
                type="button"
                onClick={() => handleCaseChange('lower')}
                className={`p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] font-mono transition-colors cursor-pointer text-center border ${caseMode === 'lower'
                  ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                  : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
                  }`}
              >
                lowercase
              </button>
              <button
                type="button"
                onClick={() => handleCaseChange('upper')}
                className={`p-1.5 rounded-[max(0px,calc(var(--radius)-2px))] font-mono transition-colors cursor-pointer text-center border ${caseMode === 'upper'
                  ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                  : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
                  }`}
              >
                UPPERCASE
              </button>
            </div>
          </div>

          {/* Number injection */}
          <div className="p-3 rounded-[var(--radius)] border border-border bg-card flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-foreground block">
                Include number
              </span>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Appends random digits to satisfy legacy complexity rules
              </p>
            </div>
            <Switch
              checked={!!options.includeNumber}
              onCheckedChange={(checked) => handleOptionChange({ includeNumber: checked })}
              ariaLabel="Include number"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const PassphraseGenerator = React.memo(PassphraseGeneratorComponent);
PassphraseGenerator.displayName = 'PassphraseGenerator';
