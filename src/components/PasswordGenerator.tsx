import { useState, useEffect, useRef } from "react";
import { Copy, RefreshCw, Check, Zap, Shield, Clock, Hash, Eye, EyeOff, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { 
  generatePassword, 
  generatePassphrase,
  calculatePasswordStrength, 
  calculateTimeToCrack,
  type PasswordOptions 
} from "@/utils/passwordGenerator";

const PasswordGenerator = () => {
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("password");
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeSimilar: false,
    excludeAmbiguous: false,
  });
  
  const [passphraseOptions, setPassphraseOptions] = useState({
    wordCount: 4,
    separator: '-',
    capitalize: false,
  });

  const strength = password ? calculatePasswordStrength(password) : null;
  const crackTime = password ? calculateTimeToCrack(password) : null;
  const [masked, setMasked] = useState(false);

  type HistoryItem = {
    id: number;
    password: string;
    type: "password" | "passphrase";
    createdAt: number;
  };

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const HISTORY_KEY = "passplex_history_v1";

  // Clipboard auto-clear settings
  const AUTO_CLEAR_KEY = "passplex_auto_clear_v1";
  const AUTO_CLEAR_SECONDS_KEY = "passplex_auto_clear_seconds_v1";
  const [autoClearEnabled, setAutoClearEnabled] = useState(false);
  const [autoClearSeconds, setAutoClearSeconds] = useState(15);
  const clearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTO_CLEAR_KEY);
      if (raw) setAutoClearEnabled(raw === "true");
      const secs = localStorage.getItem(AUTO_CLEAR_SECONDS_KEY);
      if (secs) setAutoClearSeconds(Number(secs));
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_CLEAR_KEY, autoClearEnabled ? "true" : "false");
      localStorage.setItem(AUTO_CLEAR_SECONDS_KEY, String(autoClearSeconds));
    } catch (e) {
      // ignore
    }
  }, [autoClearEnabled, autoClearSeconds]);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) {
        window.clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch (e) {
      // ignore parse errors
    }
  }, []);

  const persistHistory = (items: HistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch (e) {
      // ignore storage errors (e.g., quota)
    }
  };

  const addToHistory = (pw: string, type: HistoryItem["type"]) => {
    if (!pw) return;
    const item: HistoryItem = { id: Date.now(), password: pw, type, createdAt: Date.now() };
    const next = [item, ...history].slice(0, 20); // keep last 20
    persistHistory(next);
  };

  const removeHistoryItem = (id: number) => {
    persistHistory(history.filter((h) => h.id !== id));
  };

  const clearHistory = () => {
    persistHistory([]);
  };

  // Generate initial password
  useEffect(() => {
    handleGenerate();
  }, []);

  const handleGenerate = () => {
    try {
      const newPassword = activeTab === "password" 
        ? generatePassword(options)
        : generatePassphrase(passphraseOptions.wordCount, passphraseOptions.separator);
      
      setPassword(newPassword);
      // add to history
      addToHistory(newPassword, activeTab === "password" ? "password" : "passphrase");
      setCopied(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate password",
        variant: "destructive",
      });
    }
  };

  const handleCopy = async () => {
    if (!password) return;
    
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Password copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);

      // schedule auto-clear if enabled
      if (autoClearEnabled) {
        if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = window.setTimeout(async () => {
          try {
            await navigator.clipboard.writeText("");
            toast({ title: "Clipboard cleared", description: `Clipboard cleared after ${autoClearSeconds}s` });
          } catch (e) {
            // Some browsers may block programmatic clipboard writes; inform user
            toast({ title: "Notice", description: "Could not automatically clear clipboard on this browser.", variant: "default" });
          }
        }, autoClearSeconds * 1000);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy password",
        variant: "destructive",
      });
    }
  };

  const copySpecific = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast({ title: "Copied!", description: "Password copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);

      if (autoClearEnabled) {
        if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = window.setTimeout(async () => {
          try {
            await navigator.clipboard.writeText("");
            toast({ title: "Clipboard cleared", description: `Clipboard cleared after ${autoClearSeconds}s` });
          } catch (e) {
            toast({ title: "Notice", description: "Could not automatically clear clipboard on this browser.", variant: "default" });
          }
        }, autoClearSeconds * 1000);
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to copy password", variant: "destructive" });
    }
  };

  const restoreFromHistory = (value: string) => {
    setPassword(value);
    setMasked(false);
    toast({ title: "Restored", description: "Password restored to generator" });
  };

  const updateOption = <K extends keyof PasswordOptions>(key: K, value: PasswordOptions[K]) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (preset: 'memorable' | 'strong' | 'ultra') => {
    if (preset === 'memorable') {
      updateOption('length', 12);
      updateOption('uppercase', true);
      updateOption('lowercase', true);
      updateOption('numbers', true);
      updateOption('symbols', false);
      updateOption('excludeSimilar', true);
      updateOption('excludeAmbiguous', true);
    } else if (preset === 'strong') {
      updateOption('length', 16);
      updateOption('uppercase', true);
      updateOption('lowercase', true);
      updateOption('numbers', true);
      updateOption('symbols', true);
      updateOption('excludeSimilar', false);
      updateOption('excludeAmbiguous', false);
    } else if (preset === 'ultra') {
      updateOption('length', 32);
      updateOption('uppercase', true);
      updateOption('lowercase', true);
      updateOption('numbers', true);
      updateOption('symbols', true);
      updateOption('excludeSimilar', false);
      updateOption('excludeAmbiguous', false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
          <TabsTrigger value="password" className="gap-2">
            <Shield className="h-4 w-4" />
            Password
          </TabsTrigger>
          <TabsTrigger value="passphrase" className="gap-2">
            <Hash className="h-4 w-4" />
            Passphrase
          </TabsTrigger>
        </TabsList>

        {/* Password Display Card */}
          <Card className="mb-6 overflow-hidden border-2 shadow-lg">
          <CardContent className="p-6 sm:p-8">
            <div className="space-y-6">
              {/* Generated Password */}
              <div className="relative min-h-[100px] flex items-center justify-center rounded-lg bg-muted/50 px-6 py-8 border-2 border-primary/20">
                <p className="break-all text-center text-2xl sm:text-3xl md:text-4xl font-mono font-bold text-foreground tracking-wide">
                  {password ? (masked ? '•'.repeat(Math.max(8, password.length)) : password) : "Click generate"}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row gap-3 items-center">
                <Button onClick={handleGenerate} size="lg" className="flex-1 h-14 text-lg gap-2">
                  <RefreshCw className="h-5 w-5" />
                  Generate
                </Button>

                {/* Mask/Reveal toggle placed between Generate and Copy, same size as copy button */}
                <Button
                  type="button"
                  onClick={() => setMasked((v) => !v)}
                  variant="outline"
                  size="lg"
                  className="h-14 w-14 sm:w-auto px-4 sm:px-8"
                  aria-label={masked ? "Reveal password" : "Mask password"}
                >
                  {masked ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>

                <Button
                  onClick={handleCopy}
                  variant="outline"
                  size="lg"
                  disabled={!password}
                  className="h-14 w-14 sm:w-auto px-4 sm:px-8"
                >
                  {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                </Button>
              </div>

              {/* History panel */}
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setHistoryOpen((v) => !v)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    <span>History</span>
                    <span className="inline-flex items-center justify-center rounded-full bg-muted px-2 py-0.5 text-xs">{history.length}</span>
                  </button>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs">Auto-clear</Label>
                      <Switch
                        id="autoClear"
                        checked={autoClearEnabled}
                        onCheckedChange={(val) => setAutoClearEnabled(Boolean(val))}
                      />
                      <input
                        type="number"
                        min={3}
                        max={120}
                        value={autoClearSeconds}
                        onChange={(e) => setAutoClearSeconds(Number(e.target.value || 15))}
                        className="ml-2 w-16 rounded-md border px-2 py-1 text-xs"
                        aria-label="Auto clear seconds"
                      />
                      <span className="text-xs text-muted-foreground">s</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={clearHistory}
                        className="text-xs text-destructive hover:underline"
                        disabled={history.length === 0}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>

                {historyOpen && (
                  <div className="mt-3 space-y-2 max-h-48 overflow-auto">
                    {history.length === 0 ? (
                      <div className="text-xs text-muted-foreground">No history yet. Generate a password to add it here.</div>
                    ) : (
                      history.map((h) => (
                        <div key={h.id} className="flex items-center justify-between gap-3 rounded-md bg-muted/40 p-3">
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-muted-foreground">{new Date(h.createdAt).toLocaleString()}</div>
                            <div className="font-mono text-sm leading-snug break-words truncate">{h.password.length > 40 ? `${h.password.slice(0, 40)}...` : h.password}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => restoreFromHistory(h.password)}
                              className="inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs bg-primary/10 hover:bg-primary/20"
                            >
                              <RefreshCw className="h-4 w-4" />
                              <span className="hidden sm:inline">Restore</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => copySpecific(h.password)}
                              className="inline-flex items-center justify-center rounded-md px-2 py-1 text-xs bg-muted/10 hover:bg-muted/20"
                            >
                              <Copy className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => removeHistoryItem(h.id)}
                              className="inline-flex items-center justify-center rounded-md px-2 py-1 text-xs text-destructive hover:bg-destructive/10"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Strength & Stats */}
              {strength && crackTime && (
                <div className="space-y-4 pt-4 border-t border-border">
                  {/* Strength Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Strength</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: strength.color }}>
                        {strength.label}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full transition-all duration-700 ease-out"
                        style={{
                          width: `${strength.percentage}%`,
                          backgroundColor: strength.color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg bg-muted/50 p-4 border border-border">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-xs font-medium text-muted-foreground">Time to Crack</span>
                      </div>
                      <p className="text-lg font-bold text-foreground">{crackTime.timeToCrack}</p>
                      <p className="text-xs text-muted-foreground mt-1">At 10B guesses/sec</p>
                    </div>

                    <div className="rounded-lg bg-muted/50 p-4 border border-border">
                      <div className="flex items-center gap-2 mb-1">
                        <Hash className="h-4 w-4 text-primary" />
                        <span className="text-xs font-medium text-muted-foreground">Entropy</span>
                      </div>
                      <p className="text-lg font-bold text-foreground">{crackTime.entropy.toFixed(1)} bits</p>
                      <p className="text-xs text-muted-foreground mt-1">Randomness measure</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Password Options */}
        <TabsContent value="password" className="space-y-6 mt-0">
          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Quick Presets */}
                <div className="space-y-3">
                <Label className="text-sm font-semibold">Quick Presets</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <Button
                    variant="outline"
                    onClick={() => applyPreset('memorable')}
                    className="h-auto py-3 flex flex-col gap-1"
                  >
                    <span className="font-semibold">Memorable</span>
                    <span className="text-xs text-muted-foreground">12 chars</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => applyPreset('strong')}
                    className="h-auto py-3 flex flex-col gap-1"
                  >
                    <span className="font-semibold">Strong</span>
                    <span className="text-xs text-muted-foreground">16 chars</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => applyPreset('ultra')}
                    className="h-auto py-3 flex flex-col gap-1"
                  >
                    <span className="font-semibold">Ultra</span>
                    <span className="text-xs text-muted-foreground">32 chars</span>
                  </Button>
                </div>
              </div>

              {/* Length Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Length</Label>
                  <span className="text-xl font-bold text-primary">{options.length}</span>
                </div>
                <Slider
                  value={[options.length]}
                  onValueChange={([value]) => updateOption("length", value)}
                  min={4}
                  max={64}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>4</span>
                  <span>64</span>
                </div>
              </div>

              {/* Character Types */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold">Character Types</Label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Label htmlFor="uppercase" className="font-normal cursor-pointer flex-1">
                      Uppercase (A-Z)
                    </Label>
                    <Switch
                      id="uppercase"
                      checked={options.uppercase}
                      onCheckedChange={(checked) => updateOption("uppercase", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Label htmlFor="lowercase" className="font-normal cursor-pointer flex-1">
                      Lowercase (a-z)
                    </Label>
                    <Switch
                      id="lowercase"
                      checked={options.lowercase}
                      onCheckedChange={(checked) => updateOption("lowercase", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Label htmlFor="numbers" className="font-normal cursor-pointer flex-1">
                      Numbers (0-9)
                    </Label>
                    <Switch
                      id="numbers"
                      checked={options.numbers}
                      onCheckedChange={(checked) => updateOption("numbers", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Label htmlFor="symbols" className="font-normal cursor-pointer flex-1">
                      Symbols (!@#$%^&*)
                    </Label>
                    <Switch
                      id="symbols"
                      checked={options.symbols}
                      onCheckedChange={(checked) => updateOption("symbols", checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Advanced Options */}
              <div className="space-y-3 pt-3 border-t border-border">
                <Label className="text-sm font-semibold">Advanced Options</Label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Label htmlFor="excludeSimilar" className="font-normal cursor-pointer flex-1 text-sm">
                      Exclude Similar (i, l, 1, L, o, 0, O)
                    </Label>
                    <Switch
                      id="excludeSimilar"
                      checked={options.excludeSimilar}
                      onCheckedChange={(checked) => updateOption("excludeSimilar", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Label htmlFor="excludeAmbiguous" className="font-normal cursor-pointer flex-1 text-sm">
                      Exclude Ambiguous ({`{} [] () / \\ ' " \``})
                    </Label>
                    <Switch
                      id="excludeAmbiguous"
                      checked={options.excludeAmbiguous}
                      onCheckedChange={(checked) => updateOption("excludeAmbiguous", checked)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Passphrase Options */}
        <TabsContent value="passphrase" className="space-y-6 mt-0">
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Number of Words</Label>
                  <span className="text-xl font-bold text-primary">{passphraseOptions.wordCount}</span>
                </div>
                <Slider
                  value={[passphraseOptions.wordCount]}
                  onValueChange={([value]) => setPassphraseOptions(prev => ({ ...prev, wordCount: value }))}
                  min={3}
                  max={8}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>3 words</span>
                  <span>8 words</span>
                </div>
              </div>

                <div className="space-y-3">
                <Label className="text-sm font-semibold">Separator</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['-', '_', '.', ' '].map((sep) => (
                    <Button
                      key={sep}
                      variant={passphraseOptions.separator === sep ? "default" : "outline"}
                      onClick={() => setPassphraseOptions(prev => ({ ...prev, separator: sep }))}
                      className="font-mono text-lg h-12"
                    >
                      {sep === ' ' ? 'Space' : sep}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-info/10 border border-info/20 p-4">
                <p className="text-sm text-foreground">
                  <strong>Tip:</strong> Passphrases are easier to remember and type, while still being secure. 
                  They work great for master passwords or frequently-used credentials.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PasswordGenerator;
