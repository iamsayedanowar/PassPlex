import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Copy,
  Check,
  Eye,
  EyeOff,
  Edit3,
  ChevronDown,
  History,
  Palette,
} from 'lucide-react';
import { Button } from './ui/button';

interface PasswordDisplayProps {
  password: string;
  isManuallyEdited: boolean;
  onPasswordChange: (newPassword: string) => void;
  onRegenerate: () => void;
  error?: string;
  history?: string[];
}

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

const PasswordDisplayComponent: React.FC<PasswordDisplayProps> = ({
  password,
  isManuallyEdited,
  onPasswordChange,
  onRegenerate,
  error,
  history = [],
}) => {
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(true);
  const [showFormatMenu, setShowFormatMenu] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [syntaxHighlight, setSyntaxHighlight] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [copiedAnnouncement, setCopiedAnnouncement] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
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

  // Close format dropdown on click outside
  useEffect(() => {
    if (!showFormatMenu) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowFormatMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showFormatMenu]);

  const handleCopy = async (customText?: string, formatName: string = 'Password') => {
    const textToCopy = customText ?? password;
    if (!textToCopy) return;

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);

    let announcementText = `${formatName} copied to clipboard`;
    if (announcementText === lastAnnouncementRef.current) {
      announcementText += '\u00A0';
    }
    lastAnnouncementRef.current = announcementText;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setCopiedAnnouncement(announcementText);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        setCopiedAnnouncement('');
      }, 1600);
    } catch {
      if (inputRef.current) {
        inputRef.current.select();
        document.execCommand('copy');
        setCopied(true);
        setCopiedAnnouncement(announcementText);
        copyTimerRef.current = setTimeout(() => {
          setCopied(false);
          setCopiedAnnouncement('');
        }, 1600);
      }
    }
    setShowFormatMenu(false);
  };

  // Keyboard shortcut listener for space/r/m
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
          onRegenerate();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setShowPassword((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onRegenerate]);

  // Composition metrics
  const metrics = useMemo(() => {
    let uppers = 0,
      lowers = 0,
      digits = 0,
      syms = 0;
    for (let i = 0; i < password.length; i++) {
      const c = password[i];
      if (isUpper(c)) uppers++;
      else if (isLower(c)) lowers++;
      else if (isDigit(c)) digits++;
      else syms++;
    }
    return { uppers, lowers, digits, syms };
  }, [password]);

  // Character formatting with semantic role tints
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
        title="Symbol"
      >
        {char}
      </span>
    );
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Screen reader live announcement */}
      <div className="sr-only" aria-live="polite" role="status">
        {copiedAnnouncement}
      </div>

      {/* Header toolbar */}
      <div className="flex items-center justify-between text-xs px-0.5">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">
            Generated credential
          </span>
          {isManuallyEdited && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
              <Edit3 className="w-2.5 h-2.5" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded-[var(--radius)] bg-muted/60 text-muted-foreground border border-border tabular-nums">
            {password.length} chars
          </span>

          {history.length > 1 && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-sans text-muted-foreground hover:text-foreground hover:bg-muted rounded-[var(--radius)] border border-border transition-colors cursor-pointer"
              title="Recent history"
            >
              <History className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
              <span className="tabular-nums">History ({history.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Password Output Viewport */}
      <div className="relative rounded-[var(--radius)] border border-border bg-card focus-within:border-primary/60 transition-colors">
        <div className="flex flex-col sm:flex-row items-stretch">
          {/* Text/Input Area */}
          <div
            ref={containerRef}
            className="flex-1 flex items-center min-h-[52px] sm:min-h-[58px] px-3.5 sm:px-4 py-2 overflow-x-auto cursor-text no-scrollbar-desktop"
            onClick={() => {
              setIsEditing(true);
              inputRef.current?.focus();
            }}
          >
            {syntaxHighlight && !isEditing ? (
              <div
                className="w-full font-mono text-base sm:text-lg tracking-wide whitespace-nowrap select-all"
                title="Click to edit directly"
              >
                {password.length > 0 ? (
                  password.split('').map(renderSyntaxChar)
                ) : (
                  <span className="text-muted-foreground/40 font-sans text-sm">
                    No password generated.
                  </span>
                )}
              </div>
            ) : (
              <input
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                onBlur={() => setIsEditing(false)}
                placeholder="Generated password appears here..."
                className="w-full bg-transparent font-mono text-base sm:text-lg text-foreground tracking-wide outline-none placeholder:text-muted-foreground/40 border-none p-0 focus:ring-0 select-all"
                autoComplete="off"
                spellCheck="false"
                aria-label="Generated password"
              />
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between sm:justify-end gap-1 px-3 py-1.5 sm:px-2.5 sm:py-0 border-t sm:border-t-0 sm:border-l border-border bg-muted/20">
            {/* View controls */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => {
                  setSyntaxHighlight(!syntaxHighlight);
                  setIsEditing(false);
                }}
                aria-label="Toggle character syntax coloring"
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
                aria-label={showPassword ? 'Mask password' : 'Show password'}
                title={showPassword ? 'Hide password (M)' : 'Show password (M)'}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-[max(0px,calc(var(--radius)-2px))] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>

            {/* Copy button & format dropdown */}
            <div ref={menuRef} className="relative flex items-center gap-1">
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => handleCopy()}
                disabled={!password}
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

              <button
                type="button"
                onClick={() => setShowFormatMenu(!showFormatMenu)}
                disabled={!password}
                aria-label="Developer export formats"
                title="Export formats (.env, JSON, SQL, shell)"
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-[max(0px,calc(var(--radius)-2px))] transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {/* Dropdown Menu */}
              {showFormatMenu && (
                <div className="absolute right-0 top-full mt-1.5 z-50 w-56 rounded-[var(--radius)] border border-border bg-popover p-1 text-popover-foreground shadow-md animate-fade-in font-sans text-xs">
                  <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground">
                    Developer Formats
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(password, 'Plain text password')}
                    className="w-full flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-2px))] hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <span className="text-foreground">Plain text</span>
                    <span className="font-mono text-[10px] text-muted-foreground">raw</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(`PASSWORD="${password}"`, 'Environment variable')}
                    className="w-full flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-2px))] hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <span className="text-foreground">Environment variable</span>
                    <span className="font-mono text-[10px] text-muted-foreground">.env</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(JSON.stringify({ password }, null, 2), 'JSON payload')}
                    className="w-full flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-2px))] hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <span className="text-foreground">JSON payload</span>
                    <span className="font-mono text-[10px] text-muted-foreground">json</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(`export CREDENTIAL_SECRET='${password}'`, 'Shell export')}
                    className="w-full flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-2px))] hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <span className="text-foreground">Shell export</span>
                    <span className="font-mono text-[10px] text-muted-foreground">sh</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(`ALTER USER 'admin'@'localhost' IDENTIFIED BY '${password}';`, 'SQL statement')}
                    className="w-full flex items-center justify-between p-2 rounded-[max(0px,calc(var(--radius)-2px))] hover:bg-muted text-left transition-colors cursor-pointer"
                  >
                    <span className="text-foreground">SQL user update</span>
                    <span className="font-mono text-[10px] text-muted-foreground">sql</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Character breakdown legend bar */}
        {password && showPassword && (
          <div className="px-3.5 py-2 sm:py-1.5 border-t border-border bg-muted/20 text-[11px] text-muted-foreground font-mono rounded-b-[max(0px,calc(var(--radius)-1px))]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:flex sm:items-center sm:gap-4 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${syntaxHighlight ? 'bg-sky-500' : 'bg-muted-foreground/40'}`} aria-hidden="true" />
                  <span className="text-foreground font-medium">{metrics.uppers}</span>
                  <span>upper</span>
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${syntaxHighlight ? 'bg-foreground/70' : 'bg-muted-foreground/40'}`} aria-hidden="true" />
                  <span className="text-foreground font-medium">{metrics.lowers}</span>
                  <span>lower</span>
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${syntaxHighlight ? 'bg-amber-500' : 'bg-muted-foreground/40'}`} aria-hidden="true" />
                  <span className="text-foreground font-medium">{metrics.digits}</span>
                  <span>digits</span>
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${syntaxHighlight ? 'bg-primary' : 'bg-muted-foreground/40'}`} aria-hidden="true" />
                  <span className="text-foreground font-medium">{metrics.syms}</span>
                  <span>symbols</span>
                </span>
              </div>

              <span className="text-[10px] text-muted-foreground/70 hidden md:inline font-sans">
                Press <kbd className="px-1 py-0.2 rounded-[max(0px,calc(var(--radius)-1px))] bg-card border border-border text-[9px] font-mono">Space</kbd> to regenerate
              </span>
            </div>
          </div>
        )}
      </div>

      {/* History Drawer */}
      {showHistory && history.length > 0 && (
        <div className="p-3 rounded-[var(--radius)] border border-border bg-card space-y-2 animate-fade-in text-xs font-sans">
          <div className="flex items-center justify-between text-muted-foreground text-[11px] border-b border-border pb-1.5">
            <span className="font-medium text-foreground flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Temporary session history</span>
            </span>
            <span className="text-[10px]">Cleared on refresh</span>
          </div>

          <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
            {history.map((histPwd, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-1.5 rounded-[max(0px,calc(var(--radius)-4px))] bg-muted/30 hover:bg-muted/70 transition-colors"
              >
                <span
                  onClick={() => onPasswordChange(histPwd)}
                  className="font-mono text-xs truncate max-w-[280px] sm:max-w-md cursor-pointer hover:text-primary transition-colors select-all tabular-nums"
                  title="Click to restore this password"
                >
                  {histPwd}
                </span>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPasswordChange(histPwd)}
                    className="px-2 py-0.5 text-[10px] text-primary hover:underline cursor-pointer"
                  >
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(histPwd, 'Previous password')}
                    className="px-2 py-0.5 text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="p-2.5 rounded-[var(--radius)] text-xs bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2" role="alert">
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export const PasswordDisplay = React.memo(PasswordDisplayComponent);
PasswordDisplay.displayName = 'PasswordDisplay';
