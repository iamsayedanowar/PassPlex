import React, { useState, useEffect } from 'react';
import { GeneratorOptions, normalizeBeginsWithType } from '@/lib/crypto';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Input } from './ui/input';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';

interface GeneratorControlsProps {
  options: GeneratorOptions;
  onOptionsChange: (newOptions: Partial<GeneratorOptions>) => void;
  hidePresets?: boolean;
}

const GeneratorControlsComponent: React.FC<GeneratorControlsProps> = ({
  options,
  onOptionsChange,
  hidePresets = false,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [prevLength, setPrevLength] = useState(options.length);
  const [inputVal, setInputVal] = useState<string>(String(options.length));

  if (options.length !== prevLength) {
    setPrevLength(options.length);
    setInputVal(String(options.length));
  }

  const lengthPresets = [12, 16, 24, 32, 64];

  const securityProfiles = [
    {
      id: 'web',
      label: 'Web account',
      desc: '16 chars · ~105 bits',
      options: {
        length: 16,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeSimilar: false,
        excludeAmbiguous: false,
      },
    },
    {
      id: 'high',
      label: 'High security',
      desc: '24 chars · ~157 bits',
      options: {
        length: 24,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeSimilar: false,
        excludeAmbiguous: false,
      },
    },
    {
      id: 'api',
      label: 'API token',
      desc: '32 chars · alphanumeric',
      options: {
        length: 32,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: false,
        excludeSimilar: false,
        excludeAmbiguous: false,
      },
    },
    {
      id: 'database',
      label: 'Database secret',
      desc: '20 chars · shell-safe',
      options: {
        length: 20,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeSimilar: true,
        excludeAmbiguous: true,
      },
    },
    {
      id: 'pin',
      label: 'Numeric PIN',
      desc: '6 digits · 0-9 only',
      options: {
        length: 6,
        includeUppercase: false,
        includeLowercase: false,
        includeNumbers: true,
        includeSymbols: false,
        excludeSimilar: false,
        excludeAmbiguous: false,
      },
    },
    {
      id: 'fortress',
      label: 'Master key',
      desc: '64 chars · 419 bits',
      options: {
        length: 64,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeSimilar: false,
        excludeAmbiguous: false,
      },
    },
  ];

  const handleLengthInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setInputVal(rawValue);

    if (rawValue === '') return;

    const val = parseInt(rawValue, 10);
    if (!isNaN(val)) {
      if (val >= 4 && val <= 512) {
        onOptionsChange({ length: val });
      }
    }
  };

  const handleLengthInputBlur = () => {
    if (inputVal === '') {
      setInputVal(String(options.length));
      return;
    }
    const val = parseInt(inputVal, 10);
    if (isNaN(val)) {
      setInputVal(String(options.length));
      return;
    }
    const clamped = Math.max(4, Math.min(512, val));
    setInputVal(String(clamped));
    if (clamped !== options.length) {
      onOptionsChange({ length: clamped });
    }
  };

  const handleLengthInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    } else if (e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
      e.preventDefault();
      const current = parseInt(inputVal, 10) || options.length;
      if (current >= 512) return;
      const next = Math.min(512, current + 1);
      setInputVal(String(next));
      onOptionsChange({ length: next });
    } else if (e.key === 'ArrowDown' || e.key === '-' || e.key === '_') {
      e.preventDefault();
      const current = parseInt(inputVal, 10) || options.length;
      if (current <= 4) return;
      const next = Math.max(4, current - 1);
      setInputVal(String(next));
      onOptionsChange({ length: next });
    }
  };

  // Hotkeys for generator options: u, l, n, s, /, +, - (only works in Password & Batch Generator)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInputFocused =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        activeTag === 'select' ||
        Boolean((document.activeElement as HTMLElement)?.isContentEditable);
      const isModalOpen = Boolean(document.querySelector('[role="dialog"]'));

      if (isModalOpen) return;

      // "/" shortcut: focus password length input
      if (!isInputFocused && e.key === '/') {
        e.preventDefault();
        const input = document.getElementById('length-input') as HTMLInputElement | null;
        if (input) {
          input.focus();
          input.select();
        }
        return;
      }

      if (!isInputFocused) {
        if (e.key === 'u' || e.key === 'U') {
          e.preventDefault();
          onOptionsChange({ includeUppercase: !options.includeUppercase });
        } else if (e.key === 'l' || e.key === 'L') {
          e.preventDefault();
          onOptionsChange({ includeLowercase: !options.includeLowercase });
        } else if (e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          onOptionsChange({ includeNumbers: !options.includeNumbers });
        } else if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          onOptionsChange({ includeSymbols: !options.includeSymbols });
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          if (options.length >= 512) return;
          const next = Math.min(512, options.length + 1);
          setInputVal(String(next));
          onOptionsChange({ length: next });
        } else if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          if (options.length <= 4) return;
          const next = Math.max(4, options.length - 1);
          setInputVal(String(next));
          onOptionsChange({ length: next });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, onOptionsChange]);

  return (
    <div className="space-y-5 font-sans">
      {/* Security Presets */}
      {!hidePresets && (
        <>
          <div className="space-y-2">
            <div className="text-xs font-medium text-foreground">
              Security presets
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {securityProfiles.map((p) => {
                const isMatch =
                  options.length === p.options.length &&
                  options.includeUppercase === p.options.includeUppercase &&
                  options.includeLowercase === p.options.includeLowercase &&
                  options.includeNumbers === p.options.includeNumbers &&
                  options.includeSymbols === p.options.includeSymbols &&
                  Boolean(options.excludeSimilar) === Boolean(p.options.excludeSimilar) &&
                  Boolean(options.excludeAmbiguous) === Boolean(p.options.excludeAmbiguous);

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      if (isMatch) return;
                      onOptionsChange(p.options);
                    }}
                    className={`p-2.5 rounded-[var(--radius)] text-left border transition-colors cursor-pointer flex flex-col justify-between ${isMatch
                      ? 'bg-primary/10 border-primary/50 text-foreground shadow-2xs'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted/40'
                      }`}
                  >
                    <div className="font-medium text-xs truncate flex items-center justify-between">
                      <span>{p.label}</span>
                      {isMatch && <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-1 truncate font-mono">
                      {p.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border" />
        </>
      )}

      {/* Password Length */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <label
              htmlFor="length-input"
              className="text-xs font-medium text-foreground block font-sans"
            >
              Password length
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center rounded-[var(--radius)] border border-border bg-card shadow-2xs has-[input:focus]:ring-1 has-[input:focus]:ring-ring has-[input:focus]:border-ring overflow-hidden">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  (document.activeElement as HTMLElement)?.blur?.();
                }}
                onClick={() => {
                  const current = parseInt(inputVal, 10) || options.length;
                  if (current <= 4) return;
                  const next = Math.max(4, current - 1);
                  setInputVal(String(next));
                  onOptionsChange({ length: next });
                }}
                disabled={options.length <= 4}
                className="h-8 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer border-r border-border select-none outline-none focus:outline-none"
                aria-label="Decrease password length"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
              <input
                id="length-input"
                type="number"
                min={4}
                max={512}
                value={inputVal}
                onChange={handleLengthInputChange}
                onBlur={handleLengthInputBlur}
                onKeyDown={handleLengthInputKeyDown}
                onWheel={(e) => e.currentTarget.blur()}
                aria-label="Numerical password length input"
                className="w-12 text-center font-mono font-medium text-xs h-8 bg-transparent text-foreground tabular-nums outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  (document.activeElement as HTMLElement)?.blur?.();
                }}
                onClick={() => {
                  const current = parseInt(inputVal, 10) || options.length;
                  if (current >= 512) return;
                  const next = Math.min(512, current + 1);
                  setInputVal(String(next));
                  onOptionsChange({ length: next });
                }}
                disabled={options.length >= 512}
                className="h-8 w-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer border-l border-border select-none outline-none focus:outline-none"
                aria-label="Increase password length"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
            <span className="text-xs text-muted-foreground font-mono">chars</span>
          </div>
        </div>

        {/* Slider */}
        <div className="py-1">
          <Slider
            min={4}
            max={512}
            value={options.length}
            onValueChange={(len) => onOptionsChange({ length: len })}
            ariaLabel="Password length slider"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono mt-1 tabular-nums">
            <span>4 min</span>
            <span>512 max</span>
          </div>
        </div>

        {/* Quick Length Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-xs text-muted-foreground mr-1 font-sans">
            Presets:
          </span>
          {lengthPresets.map((len) => (
            <button
              key={len}
              type="button"
              onClick={() => {
                if (options.length === len) return;
                onOptionsChange({ length: len });
              }}
              className={`inline-flex items-center justify-center px-2.5 py-1 rounded-[max(0px,calc(var(--radius)-1px))] text-xs font-mono transition-colors cursor-pointer border tabular-nums ${options.length === len
                ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-muted'
                }`}
            >
              {len}
            </button>
          ))}
          {!lengthPresets.includes(options.length) && (
            <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-[max(0px,calc(var(--radius)-1px))] text-xs font-mono text-primary bg-primary/10 border border-primary/20 tabular-nums">
              {options.length}
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-border" />

      {/* Character Sets */}
      <div className="space-y-2.5">
        <label className="text-xs font-medium text-foreground block font-sans">
          Character sets
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Uppercase */}
          <div
            onClick={() =>
              onOptionsChange({ includeUppercase: !options.includeUppercase })
            }
            className={`flex items-center justify-between p-3 rounded-[var(--radius)] border transition-colors cursor-pointer select-none ${options.includeUppercase
              ? 'bg-card border-border'
              : 'bg-muted/30 border-border/60 opacity-60'
              }`}
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">
                  Uppercase letters
                </span>
                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))]">
                  A-Z
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                26 characters
              </p>
            </div>
            <Switch
              checked={options.includeUppercase}
              onCheckedChange={(checked) =>
                onOptionsChange({ includeUppercase: checked })
              }
              ariaLabel="Include uppercase letters"
            />
          </div>

          {/* Lowercase */}
          <div
            onClick={() =>
              onOptionsChange({ includeLowercase: !options.includeLowercase })
            }
            className={`flex items-center justify-between p-3 rounded-[var(--radius)] border transition-colors cursor-pointer select-none ${options.includeLowercase
              ? 'bg-card border-border'
              : 'bg-muted/30 border-border/60 opacity-60'
              }`}
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">
                  Lowercase letters
                </span>
                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))]">
                  a-z
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                26 characters
              </p>
            </div>
            <Switch
              checked={options.includeLowercase}
              onCheckedChange={(checked) =>
                onOptionsChange({ includeLowercase: checked })
              }
              ariaLabel="Include lowercase letters"
            />
          </div>

          {/* Numbers */}
          <div
            onClick={() =>
              onOptionsChange({ includeNumbers: !options.includeNumbers })
            }
            className={`flex items-center justify-between p-3 rounded-[var(--radius)] border transition-colors cursor-pointer select-none ${options.includeNumbers
              ? 'bg-card border-border'
              : 'bg-muted/30 border-border/60 opacity-60'
              }`}
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">
                  Numbers
                </span>
                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))]">
                  0-9
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                10 characters
              </p>
            </div>
            <Switch
              checked={options.includeNumbers}
              onCheckedChange={(checked) =>
                onOptionsChange({ includeNumbers: checked })
              }
              ariaLabel="Include numbers"
            />
          </div>

          {/* Symbols */}
          <div
            onClick={() =>
              onOptionsChange({ includeSymbols: !options.includeSymbols })
            }
            className={`flex items-center justify-between p-3 rounded-[var(--radius)] border transition-colors cursor-pointer select-none ${options.includeSymbols
              ? 'bg-card border-border'
              : 'bg-muted/30 border-border/60 opacity-60'
              }`}
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">
                  Special symbols
                </span>
                <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))]">
                  !@#$
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                32 characters
              </p>
            </div>
            <Switch
              checked={options.includeSymbols}
              onCheckedChange={(checked) =>
                onOptionsChange({ includeSymbols: checked })
              }
              ariaLabel="Include special symbols"
            />
          </div>
        </div>
      </div>

      {/* Exclude Characters & Advanced Rules */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="exclude-input"
            className="text-xs font-medium text-foreground block font-sans"
          >
            Exclude characters
          </label>
          {options.excludeChars && (
            <button
              type="button"
              onClick={() => onOptionsChange({ excludeChars: '' })}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <Input
          id="exclude-input"
          type="text"
          placeholder="e.g. &quot; ' / \ < > { } [ ]"
          value={options.excludeChars}
          onChange={(e) => onOptionsChange({ excludeChars: e.target.value })}
          className="font-mono text-xs bg-card border-border focus:ring-primary"
        />

        {/* Advanced Filters */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <span>Advanced exclusion rules</span>
            {showAdvanced ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-2 p-3 rounded-[max(0px,calc(var(--radius)-2px))] border border-border bg-muted/20 space-y-3 animate-fade-in">
              {/* Exclude Similar */}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-foreground block">
                    Exclude similar characters
                  </span>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Eliminates easily misread characters in monospace fonts or print.
                  </p>
                  <span className="font-mono text-[10px] bg-card border border-border px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] text-muted-foreground whitespace-nowrap inline-block">
                    i, l, 1, L, o, 0, O
                  </span>
                </div>
                <Switch
                  checked={!!options.excludeSimilar}
                  onCheckedChange={(checked) =>
                    onOptionsChange({ excludeSimilar: checked })
                  }
                  ariaLabel="Exclude similar characters"
                  className="shrink-0 mt-0.5"
                />
              </div>

              {/* Exclude Ambiguous */}
              <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-foreground block">
                    Exclude ambiguous symbols
                  </span>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Removes brackets, quotes, and slashes to prevent shell script and SQL parsing issues.
                  </p>
                  <span className="font-mono text-[10px] bg-card border border-border px-1.5 py-0.5 rounded-[max(0px,calc(var(--radius)-1px))] text-muted-foreground whitespace-nowrap inline-block">
                    {'{}[]()/\\\'"`~,;:.<>'}
                  </span>
                </div>
                <Switch
                  checked={!!options.excludeAmbiguous}
                  onCheckedChange={(checked) =>
                    onOptionsChange({ excludeAmbiguous: checked })
                  }
                  ariaLabel="Exclude ambiguous symbols"
                  className="shrink-0 mt-0.5"
                />
              </div>

              {/* Begins With */}
              <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-foreground block">
                    Begins with
                  </span>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Enforces starting character type for legacy system compliance.
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <label htmlFor="begins-with-select" className="text-[11px] text-muted-foreground sr-only">
                      Select character type to begin with
                    </label>
                    <select
                      id="begins-with-select"
                      value={normalizeBeginsWithType(options.beginsWithType)}
                      onChange={(e) =>
                        onOptionsChange({ beginsWithType: e.target.value as any })
                      }
                      aria-label="Character list for begins with rule"
                      className="h-7 text-xs font-mono bg-card border border-border rounded-[max(0px,calc(var(--radius)-1px))] px-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="uppercase">A-Z (Letter)</option>
                      <option value="lowercase">a-z (Letter)</option>
                      <option value="numbers">0-9 (Digit)</option>
                      <option value="symbols">!@#$ (Symbol)</option>
                    </select>
                  </div>
                </div>
                <Switch
                  checked={!!options.beginsWith}
                  onCheckedChange={(checked) =>
                    onOptionsChange({ beginsWith: checked })
                  }
                  ariaLabel="Begins with selected character type"
                  className="shrink-0 mt-0.5"
                />
              </div>

              {/* Exclude Duplicate Characters */}
              <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-foreground block">
                    Exclude duplicate characters
                  </span>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Guarantees that no character is repeated within the generated password.
                  </p>
                </div>
                <Switch
                  checked={!!options.excludeDuplicates}
                  onCheckedChange={(checked) =>
                    onOptionsChange({ excludeDuplicates: checked })
                  }
                  ariaLabel="Exclude duplicate characters"
                  className="shrink-0 mt-0.5"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const GeneratorControls = React.memo(GeneratorControlsComponent);
GeneratorControls.displayName = 'GeneratorControls';
