/**
 * PassPlex Password Security Analysis Engine
 * Real-time strength, entropy calculation, pattern detection, and cracking estimation.
 */

export type StrengthLevel = 'Very Weak' | 'Weak' | 'Moderate' | 'Strong' | 'Very Strong';
export type VulnerabilitySeverity = 'critical' | 'high' | 'medium' | 'low';
export type RecommendationPriority = 'high' | 'medium' | 'low';

export interface VulnerabilityItem {
  id: string;
  title: string;
  description: string;
  severity: VulnerabilitySeverity;
}

export interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  priority: RecommendationPriority;
}

export interface SecurityAnalysis {
  password: string;
  length: number;
  entropy: number; // in bits
  poolSize: number;
  strengthLevel: StrengthLevel;
  strengthScore: number; // 0 to 100
  crackTimeOffline: string;
  crackTimeOnline: string;
  crackTimeSeconds: number;
  composition: {
    uppercase: number;
    lowercase: number;
    numbers: number;
    symbols: number;
    other: number;
    unique: number;
  };
  checks: {
    hasMinLength: boolean; // >= 12
    hasStrongLength: boolean; // >= 16
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
    hasDiverseMix: boolean;
    hasNoRepetition: boolean;
    hasNoSequences: boolean;
  };
  warnings: string[];
  suggestions: string[];
  vulnerabilities: VulnerabilityItem[];
  recommendations: RecommendationItem[];
}

export const COMMON_BREACHED_PATTERNS = new Set([
  'password',
  '123456',
  '123456789',
  '12345678',
  '12345',
  '111111',
  '1234567',
  'sunshine',
  'qwerty',
  'iloveyou',
  'princess',
  'admin',
  'welcome',
  'login',
  'football',
  'monkey',
  'charlie',
  'donald',
  'password1',
  'dragon',
  'master',
  'shadow',
  'ashley',
  'bailey',
  'pass123',
  'letmein',
  'trustno1',
  'starwars',
]);

// Attacker guessing rates
export const GUESSES_PER_SEC_OFFLINE = 100_000_000_000; // 100 Billion/sec (High-end GPU cluster, offline crack)
export const GUESSES_PER_SEC_ONLINE = 1_000; // 1,000/sec (Throttled / Captcha-protected web login)

/**
 * Detect sequential characters like "123", "abc", "xyz"
 */
function hasSequentialChars(str: string): boolean {
  const lower = str.toLowerCase();
  for (let i = 0; i < lower.length - 2; i++) {
    const c1 = lower.charCodeAt(i);
    const c2 = lower.charCodeAt(i + 1);
    const c3 = lower.charCodeAt(i + 2);
    if (c2 === c1 + 1 && c3 === c2 + 1) return true;
    if (c2 === c1 - 1 && c3 === c2 - 1) return true;
  }
  return false;
}

const REPEATED_CHARS_REGEX = /(.)\1{2,}/;
const SYMBOL_REGEX = /[!@#$%^&*()_+\-=[\]{}|;:,.<>?/~]/;

/**
 * Detect repeated adjacent characters like "aaa", "111"
 */
function hasRepeatedChars(str: string): boolean {
  return REPEATED_CHARS_REGEX.test(str);
}

export interface YearScale {
  exp: number;
  name: string;
  max: number;
}

export const LARGE_YEAR_SCALES: YearScale[] = [
  { exp: 309, name: 'ducentillion', max: 1000 },
  { exp: 306, name: 'uncentillion', max: 1000 },
  { exp: 303, name: 'centillion', max: 1000 },
  { exp: 300, name: 'novemnonagintillion', max: 1000 },
  { exp: 297, name: 'octononagintillion', max: 1000 },
  { exp: 294, name: 'septennonagintillion', max: 1000 },
  { exp: 291, name: 'sexnonagintillion', max: 1000 },
  { exp: 288, name: 'quinnonagintillion', max: 1000 },
  { exp: 285, name: 'quattuornonagintillion', max: 1000 },
  { exp: 282, name: 'trenonagintillion', max: 1000 },
  { exp: 279, name: 'duononagintillion', max: 1000 },
  { exp: 276, name: 'unnonagintillion', max: 1000 },
  { exp: 273, name: 'nonagintillion', max: 1000 },
  { exp: 270, name: 'novemoctogintillion', max: 1000 },
  { exp: 267, name: 'octooctogintillion', max: 1000 },
  { exp: 264, name: 'septenoctogintillion', max: 1000 },
  { exp: 261, name: 'sexoctogintillion', max: 1000 },
  { exp: 258, name: 'quinoctogintillion', max: 1000 },
  { exp: 255, name: 'quattuoroctogintillion', max: 1000 },
  { exp: 252, name: 'treoctogintillion', max: 1000 },
  { exp: 249, name: 'duooctogintillion', max: 1000 },
  { exp: 246, name: 'unoctogintillion', max: 1000 },
  { exp: 243, name: 'octogintillion', max: 1000 },
  { exp: 240, name: 'novemseptuagintillion', max: 1000 },
  { exp: 237, name: 'octoseptuagintillion', max: 1000 },
  { exp: 234, name: 'septenseptuagintillion', max: 1000 },
  { exp: 231, name: 'sexseptuagintillion', max: 1000 },
  { exp: 228, name: 'quinseptuagintillion', max: 1000 },
  { exp: 225, name: 'quattuorseptuagintillion', max: 1000 },
  { exp: 222, name: 'treseptuagintillion', max: 1000 },
  { exp: 219, name: 'duoseptuagintillion', max: 1000 },
  { exp: 216, name: 'unseptuagintillion', max: 1000 },
  { exp: 213, name: 'septuagintillion', max: 1000 },
  { exp: 210, name: 'novemsexagintillion', max: 1000 },
  { exp: 207, name: 'octosexagintillion', max: 1000 },
  { exp: 204, name: 'septensexagintillion', max: 1000 },
  { exp: 201, name: 'sexsexagintillion', max: 1000 },
  { exp: 198, name: 'quinsexagintillion', max: 1000 },
  { exp: 195, name: 'quattuorsexagintillion', max: 1000 },
  { exp: 192, name: 'tresexagintillion', max: 1000 },
  { exp: 189, name: 'duosexagintillion', max: 1000 },
  { exp: 186, name: 'unsexagintillion', max: 1000 },
  { exp: 183, name: 'sexagintillion', max: 1000 },
  { exp: 180, name: 'novemquinquagintillion', max: 1000 },
  { exp: 177, name: 'octoquinquagintillion', max: 1000 },
  { exp: 174, name: 'septenquinquagintillion', max: 1000 },
  { exp: 171, name: 'sexquinquagintillion', max: 1000 },
  { exp: 168, name: 'quinquinquagintillion', max: 1000 },
  { exp: 165, name: 'quattuorquinquagintillion', max: 1000 },
  { exp: 162, name: 'trequinquagintillion', max: 1000 },
  { exp: 159, name: 'duoquinquagintillion', max: 1000 },
  { exp: 156, name: 'unquinquagintillion', max: 1000 },
  { exp: 153, name: 'quinquagintillion', max: 1000 },
  { exp: 150, name: 'novemquadragintillion', max: 1000 },
  { exp: 147, name: 'octoquadragintillion', max: 1000 },
  { exp: 144, name: 'septenquadragintillion', max: 1000 },
  { exp: 141, name: 'sexquadragintillion', max: 1000 },
  { exp: 138, name: 'quinquadragintillion', max: 1000 },
  { exp: 135, name: 'quattuorquadragintillion', max: 1000 },
  { exp: 132, name: 'trequadragintillion', max: 1000 },
  { exp: 129, name: 'duoquadragintillion', max: 1000 },
  { exp: 126, name: 'unquadragintillion', max: 1000 },
  { exp: 123, name: 'quadragintillion', max: 1000 },
  { exp: 120, name: 'novemtrigintillion', max: 1000 },
  { exp: 117, name: 'octotrigintillion', max: 1000 },
  { exp: 114, name: 'septentrigintillion', max: 1000 },
  { exp: 111, name: 'sextrigintillion', max: 1000 },
  { exp: 108, name: 'quintrigintillion', max: 1000 },
  { exp: 105, name: 'quattuortrigintillion', max: 1000 },
  { exp: 102, name: 'tretrigintillion', max: 1000 },
  { exp: 100, name: 'googol', max: 100 },
  { exp: 99, name: 'duotrigintillion', max: 10 },
  { exp: 96, name: 'untrigintillion', max: 1000 },
  { exp: 93, name: 'trigintillion', max: 1000 },
  { exp: 90, name: 'novemvigintillion', max: 1000 },
  { exp: 87, name: 'octovigintillion', max: 1000 },
  { exp: 84, name: 'septenvigintillion', max: 1000 },
  { exp: 81, name: 'sexvigintillion', max: 1000 },
  { exp: 78, name: 'quinvigintillion', max: 1000 },
  { exp: 75, name: 'quattuorvigintillion', max: 1000 },
  { exp: 72, name: 'trevigintillion', max: 1000 },
  { exp: 69, name: 'duovigintillion', max: 1000 },
  { exp: 66, name: 'unvigintillion', max: 1000 },
  { exp: 63, name: 'vigintillion', max: 1000 },
  { exp: 60, name: 'novemdecillion', max: 1000 },
  { exp: 57, name: 'octodecillion', max: 1000 },
  { exp: 54, name: 'septendecillion', max: 1000 },
  { exp: 51, name: 'sexdecillion', max: 1000 },
  { exp: 48, name: 'quindecillion', max: 1000 },
  { exp: 45, name: 'quattuordecillion', max: 1000 },
  { exp: 42, name: 'tredecillion', max: 1000 },
  { exp: 39, name: 'duodecillion', max: 1000 },
  { exp: 36, name: 'undecillion', max: 1000 },
  { exp: 33, name: 'decillion', max: 1000 },
  { exp: 30, name: 'nonillion', max: 1000 },
  { exp: 27, name: 'octillion', max: 1000 },
  { exp: 24, name: 'septillion', max: 1000 },
  { exp: 21, name: 'sextillion', max: 1000 },
  { exp: 18, name: 'quintillion', max: 1000 },
  { exp: 15, name: 'quadrillion', max: 1000 },
  { exp: 12, name: 'trillion', max: 1000 },
  { exp: 9, name: 'billion', max: 1000 },
  { exp: 6, name: 'million', max: 1000 },
  { exp: 3, name: 'thousand', max: 1000 },
];

/**
 * Format seconds or entropy into human-readable duration with proper singular/plural grammar
 * and astronomical year scales up through ducentillions of years (10^309).
 */
export function formatDuration(
  seconds: number,
  entropy?: number,
  guessesPerSec?: number
): string {
  if (Number.isNaN(seconds) || seconds <= 0) return 'Instant (< 1 ms)';
  if (seconds < 0.001) return 'Instant (< 1 ms)';
  if (seconds < 1) return 'Less than a second';

  if (seconds < 60) {
    const s = Math.round(seconds);
    return `${s} ${s === 1 ? 'second' : 'seconds'}`;
  }

  const minutes = seconds / 60;
  if (minutes < 60) {
    const m = Math.round(minutes);
    return `${m} ${m === 1 ? 'minute' : 'minutes'}`;
  }

  const hours = minutes / 60;
  if (hours < 24) {
    const h = Math.round(hours);
    return `${h} ${h === 1 ? 'hour' : 'hours'}`;
  }

  const days = hours / 24;
  if (days < 30) {
    const d = Math.round(days);
    return `${d} ${d === 1 ? 'day' : 'days'}`;
  }

  const months = days / 30.4375;
  if (months < 12) {
    const mo = Math.round(months);
    return `${mo} ${mo === 1 ? 'month' : 'months'}`;
  }

  const years = days / 365.25;
  if (years < 1000) {
    const y = Math.round(years);
    return `${y} ${y === 1 ? 'year' : 'years'}`;
  }

  // Astronomical year formatting (1,000 to 10^309+ years)
  // Compute log10(years) logarithmically to prevent IEEE-754 float overflow on high-entropy keys
  let logYears: number;
  if (entropy !== undefined && guessesPerSec !== undefined && entropy > 0) {
    const logCombinationsHalf = (entropy - 1) * Math.LOG10E * Math.LN2;
    const logSeconds = logCombinationsHalf - Math.log10(guessesPerSec);
    logYears = logSeconds - Math.log10(365.25 * 86400);
  } else if (Number.isFinite(seconds)) {
    logYears = Math.log10(years);
  } else {
    return 'Ducentillions of centuries';
  }

  if (logYears >= 312) {
    return 'Ducentillions of centuries';
  }

  for (let i = 0; i < LARGE_YEAR_SCALES.length; i++) {
    const scale = LARGE_YEAR_SCALES[i];
    if (logYears >= scale.exp - 0.00000001) {
      const val = Math.pow(10, logYears - scale.exp);
      // Rollover check: e.g. 999.96 thousand -> 1.0 million
      if (val >= scale.max - 0.05 && i > 0) {
        const nextScale = LARGE_YEAR_SCALES[i - 1];
        const nextVal = Math.pow(10, logYears - nextScale.exp);
        return `${nextVal.toFixed(1)} ${nextScale.name} years`;
      }
      return `${val.toFixed(1)} ${scale.name} years`;
    }
  }

  return 'Ducentillions of centuries';
}

/**
 * Analyze any password string in real-time
 */
export function analyzePassword(password: string): SecurityAnalysis {
  if (!password) {
    return {
      password: '',
      length: 0,
      entropy: 0,
      poolSize: 0,
      strengthLevel: 'Very Weak',
      strengthScore: 0,
      crackTimeOffline: 'Instant (< 1 ms)',
      crackTimeOnline: 'Instant (< 1 ms)',
      crackTimeSeconds: 0,
      composition: { uppercase: 0, lowercase: 0, numbers: 0, symbols: 0, other: 0, unique: 0 },
      checks: {
        hasMinLength: false,
        hasStrongLength: false,
        hasUpper: false,
        hasLower: false,
        hasNumber: false,
        hasSymbol: false,
        hasDiverseMix: false,
        hasNoRepetition: true,
        hasNoSequences: true,
      },
      warnings: ['No password entered.'],
      suggestions: ['Enter or generate a password to inspect security.'],
      vulnerabilities: [],
      recommendations: [
        {
          id: 'enter-password',
          title: 'Enter or generate a password',
          description: 'Type or paste a password to audit vulnerabilities and attack resistance.',
          priority: 'low',
        },
      ],
    };
  }

  const length = password.length;
  let uppercase = 0;
  let lowercase = 0;
  let numbers = 0;
  let symbols = 0;
  let other = 0;

  const uniqueChars = new Set<string>();

  for (let i = 0; i < length; i++) {
    const char = password[i];
    uniqueChars.add(char);
    const code = char.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      uppercase++;
    } else if (code >= 97 && code <= 122) {
      lowercase++;
    } else if (code >= 48 && code <= 57) {
      numbers++;
    } else if (SYMBOL_REGEX.test(char)) {
      symbols++;
    } else {
      other++;
    }
  }

  // Calculate character pool size based on character categories detected
  let poolSize = 0;
  if (uppercase > 0) poolSize += 26;
  if (lowercase > 0) poolSize += 26;
  if (numbers > 0) poolSize += 10;
  if (symbols > 0) poolSize += 32;
  if (other > 0) poolSize += 30; // fallback for extended UTF-8 / punctuation

  // Theoretical brute-force entropy: E = L * log2(R)
  let rawEntropy = poolSize > 0 ? length * Math.log2(poolSize) : 0;

  // Repetition penalty: reduce entropy if characters are heavily repeated
  const uniqueRatio = uniqueChars.size / length;
  if (uniqueRatio < 0.5 && length > 6) {
    rawEntropy *= 0.75;
  }

  // Sequences and repeats penalty
  const hasSeq = hasSequentialChars(password);
  const hasRep = hasRepeatedChars(password);
  if (hasSeq) rawEntropy = Math.max(0, rawEntropy - 8);
  if (hasRep) rawEntropy = Math.max(0, rawEntropy - 6);

  const entropy = Math.max(0, Number(rawEntropy.toFixed(1)));

  // Estimate cracking time (Average 50% search space = 2^(E - 1))
  // JS Number overflow occurs at 2^1024, handled logarithmically in formatDuration
  let crackSecondsOffline = 0;
  let crackSecondsOnline = 0;

  if (entropy > 1024) {
    crackSecondsOffline = Number.POSITIVE_INFINITY;
    crackSecondsOnline = Number.POSITIVE_INFINITY;
  } else if (entropy > 0) {
    // 2^(E - 1) / guessesPerSec
    const combinationsHalf = Math.pow(2, entropy - 1);
    crackSecondsOffline = combinationsHalf / GUESSES_PER_SEC_OFFLINE;
    crackSecondsOnline = combinationsHalf / GUESSES_PER_SEC_ONLINE;
  }

  // Determine strength level and 0-100 score
  let strengthLevel: StrengthLevel = 'Very Weak';
  let strengthScore = 0;

  if (length < 8 || entropy < 36) {
    strengthLevel = 'Very Weak';
    strengthScore = Math.min(20, Math.round((entropy / 36) * 20));
  } else if (entropy < 56) {
    strengthLevel = 'Weak';
    strengthScore = 20 + Math.round(((entropy - 36) / 20) * 20); // 20-40
  } else if (entropy < 80) {
    strengthLevel = 'Moderate';
    strengthScore = 40 + Math.round(((entropy - 56) / 24) * 25); // 40-65
  } else if (entropy < 112) {
    strengthLevel = 'Strong';
    strengthScore = 65 + Math.round(((entropy - 80) / 32) * 25); // 65-90
  } else {
    strengthLevel = 'Very Strong';
    strengthScore = Math.min(100, 90 + Math.round(((entropy - 112) / 30) * 10)); // 90-100
  }

  // Checks
  const hasUpper = uppercase > 0;
  const hasLower = lowercase > 0;
  const hasNumber = numbers > 0;
  const hasSymbol = symbols > 0;
  const categoryCount = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
  const hasDiverseMix = categoryCount >= 3;
  const hasMinLength = length >= 12;
  const hasStrongLength = length >= 16;
  const hasNoRepetition = !hasRep;
  const hasNoSequences = !hasSeq;

  // Warnings & suggestions
  const warnings: string[] = [];
  const suggestions: string[] = [];
  const vulnerabilities: VulnerabilityItem[] = [];
  const recommendations: RecommendationItem[] = [];

  const lowerTrimmed = password.toLowerCase().trim();
  const isBreached = COMMON_BREACHED_PATTERNS.has(lowerTrimmed);

  if (isBreached) {
    vulnerabilities.push({
      id: 'breached',
      title: 'Known Leaked Credential',
      description: 'Found in publicly compromised password dictionaries. Highly susceptible to immediate automated attack.',
      severity: 'critical',
    });
    recommendations.push({
      id: 'replace-breached',
      title: 'Replace compromised password immediately',
      description: 'Avoid commonly breached dictionary strings. Generate a cryptographically randomized alternative.',
      priority: 'high',
    });
  }

  if (length < 8) {
    vulnerabilities.push({
      id: 'length-critical',
      title: 'Critically Short Length',
      description: `Password length is only ${length} characters. Modern GPUs crack sub-8 character keys near-instantly.`,
      severity: 'critical',
    });
  } else if (length < 12) {
    vulnerabilities.push({
      id: 'length-short',
      title: 'Suboptimal Character Length',
      description: `Length is ${length} characters. Standard security policies require at least 12–16 characters.`,
      severity: 'high',
    });
  } else if (length < 16) {
    vulnerabilities.push({
      id: 'length-moderate',
      title: 'Below Recommended 16+ Characters',
      description: `Length is ${length} characters. While moderate, 16+ characters ensures long-term brute-force protection.`,
      severity: 'medium',
    });
  }

  if (length < 16) {
    recommendations.push({
      id: 'extend-length',
      title: 'Extend length to 16+ characters',
      description: 'Each added character exponentially expands the theoretical search space (2^H).',
      priority: 'high',
    });
  }

  if (hasSeq) {
    vulnerabilities.push({
      id: 'sequential-characters',
      title: 'Predictable Sequence Detected',
      description: 'Contains sequential characters (e.g. abc, 123), which attackers prioritize in rule-based attacks.',
      severity: 'medium',
    });
    recommendations.push({
      id: 'avoid-sequences',
      title: 'Remove sequential patterns',
      description: 'Break up sequential runs with unexpected character selections or randomized word tokens.',
      priority: 'medium',
    });
  }

  if (hasRep) {
    vulnerabilities.push({
      id: 'repeated-characters',
      title: 'Repeated Character Clusters',
      description: 'Contains 3 or more consecutive identical characters, collapsing the effective key space.',
      severity: 'medium',
    });
    recommendations.push({
      id: 'avoid-repeats',
      title: 'Eliminate duplicate runs',
      description: 'Avoid repeating identical characters consecutively to maintain uniform entropy.',
      priority: 'medium',
    });
  }

  if (!hasSymbol) {
    vulnerabilities.push({
      id: 'missing-symbols',
      title: 'No Special Characters',
      description: 'Lacks punctuation or special symbols, reducing the potential character pool size.',
      severity: 'medium',
    });
    recommendations.push({
      id: 'add-symbols',
      title: 'Incorporate special symbols',
      description: 'Add symbols (!@#$%^&*) to significantly expand the character pool size and key space.',
      priority: 'medium',
    });
  }

  if (!hasNumber) {
    vulnerabilities.push({
      id: 'missing-numbers',
      title: 'No Numerical Digits',
      description: 'Lacks numbers (0–9), leaving the alphabet pool size narrower.',
      severity: 'medium',
    });
    recommendations.push({
      id: 'add-numbers',
      title: 'Include numerical digits',
      description: 'Integrate numbers throughout the password rather than only at the end.',
      priority: 'medium',
    });
  }

  if (!hasUpper || !hasLower) {
    vulnerabilities.push({
      id: 'missing-mixed-case',
      title: 'Missing Mixed-Case Variation',
      description: 'Missing uppercase or lowercase alphabetic variations.',
      severity: 'medium',
    });
    recommendations.push({
      id: 'add-mixed-case',
      title: 'Mix uppercase and lowercase letters',
      description: 'Combine both uppercase (A–Z) and lowercase (a–z) characters.',
      priority: 'medium',
    });
  }

  if (entropy < 40 && !vulnerabilities.some((v) => v.id === 'length-critical')) {
    vulnerabilities.push({
      id: 'low-entropy',
      title: 'Low Shannon Entropy',
      description: `Entropy is only ${entropy} bits. Offline clusters can crack this space in minutes.`,
      severity: 'high',
    });
  }

  if (isBreached) {
    warnings.push('Found in common leaked credential wordlists (compromised in data breaches).');
    suggestions.push('Immediately replace this password with a randomized alternative.');
  }

  if (length < 12) {
    warnings.push(`Length is ${length} characters (16+ recommended).`);
  }
  if (categoryCount < 3) {
    warnings.push('Uses fewer than 3 character sets.');
  }
  if (hasRep) {
    warnings.push('Contains 3 or more repeating characters.');
  }
  if (hasSeq) {
    warnings.push('Contains sequential characters (e.g., abc, 123).');
  }

  if (!hasSymbol) {
    suggestions.push('Include special symbols to increase entropy.');
  }
  if (!hasNumber) {
    suggestions.push('Include numerical digits (0–9).');
  }
  if (length < 16) {
    suggestions.push('Increase length to 16+ characters for higher brute-force resistance.');
  }

  if (vulnerabilities.length === 0) {
    recommendations.push({
      id: 'strong-baseline',
      title: 'Cryptographic baseline achieved',
      description: 'Strong Shannon entropy and clean character distribution. Store safely in an encrypted vault.',
      priority: 'low',
    });
  }

  return {
    password,
    length,
    entropy,
    poolSize,
    strengthLevel,
    strengthScore: Math.max(5, Math.min(100, strengthScore)),
    crackTimeOffline: formatDuration(crackSecondsOffline, entropy, GUESSES_PER_SEC_OFFLINE),
    crackTimeOnline: formatDuration(crackSecondsOnline, entropy, GUESSES_PER_SEC_ONLINE),
    crackTimeSeconds: crackSecondsOffline,
    composition: {
      uppercase,
      lowercase,
      numbers,
      symbols,
      other,
      unique: uniqueChars.size,
    },
    checks: {
      hasMinLength,
      hasStrongLength,
      hasUpper,
      hasLower,
      hasNumber,
      hasSymbol,
      hasDiverseMix,
      hasNoRepetition,
      hasNoSequences,
    },
    warnings,
    suggestions,
    vulnerabilities,
    recommendations,
  };
}

/**
 * Return theme color classes for each strength level
 */
export function getStrengthColor(level: StrengthLevel): {
  color: string;
  bgColor: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
} {
  switch (level) {
    case 'Very Weak':
      return {
        color: 'text-rose-500',
        bgColor: 'bg-rose-500',
        borderColor: 'border-rose-500/30',
        badgeBg: 'bg-rose-500/15',
        badgeText: 'text-rose-400',
      };
    case 'Weak':
      return {
        color: 'text-amber-500',
        bgColor: 'bg-amber-500',
        borderColor: 'border-amber-500/30',
        badgeBg: 'bg-amber-500/15',
        badgeText: 'text-amber-400',
      };
    case 'Moderate':
      return {
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-500',
        borderColor: 'border-yellow-500/30',
        badgeBg: 'bg-yellow-500/15',
        badgeText: 'text-yellow-400',
      };
    case 'Strong':
      return {
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500',
        borderColor: 'border-emerald-500/30',
        badgeBg: 'bg-emerald-500/15',
        badgeText: 'text-emerald-400',
      };
    case 'Very Strong':
      return {
        color: 'text-primary',
        bgColor: 'bg-primary',
        borderColor: 'border-primary/40',
        badgeBg: 'bg-primary/20',
        badgeText: 'text-primary font-bold',
      };
  }
}

/**
 * Calculate average Shannon entropy in bits for a list of passwords
 */
export function calculateAverageEntropy(passwords: string[]): number {
  if (!passwords || passwords.length === 0) return 0;
  const total = passwords.reduce((sum, pwd) => sum + analyzePassword(pwd).entropy, 0);
  return Number((total / passwords.length).toFixed(1));
}
