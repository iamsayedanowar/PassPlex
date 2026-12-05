/**
 * PassPlex Cryptographic Generation Engine
 * Uses Web Crypto CSPRNG (globalThis.crypto / window.crypto) with strict rejection sampling
 * to guarantee ZERO modulo bias.
 * All computations are 100% client-side.
 */

export const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?/~',
} as const;

export const SIMILAR_CHARS = 'il1Lo0O';
export const AMBIGUOUS_CHARS = '{}[]()/\\\'"`~,;:.<>';

export type BeginsWithType =
  | 'uppercase'
  | 'lowercase'
  | 'numbers'
  | 'symbols'
  | 'A-Z'
  | 'a-z'
  | '0-9'
  | '!@#$';

export interface GeneratorOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeChars: string;
  excludeSimilar?: boolean;
  excludeAmbiguous?: boolean;
  beginsWith?: boolean;
  beginsWithType?: BeginsWithType;
  excludeDuplicates?: boolean;
}

export function normalizeBeginsWithType(
  type?: BeginsWithType
): 'uppercase' | 'lowercase' | 'numbers' | 'symbols' {
  if (type === 'A-Z') return 'uppercase';
  if (type === 'a-z') return 'lowercase';
  if (type === '0-9') return 'numbers';
  if (type === '!@#$') return 'symbols';
  return type || 'uppercase';
}

/**
 * Get safe Web Crypto object in both browser and test environments
 */
function getCrypto(): Crypto {
  if (typeof window !== 'undefined' && window.crypto) {
    return window.crypto;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto;
  }
  throw new Error('Web Crypto API is not supported in this environment.');
}

/**
 * Cryptographically secure integer generator in range [0, max - 1]
 * Uses 32-bit unsigned integer rejection sampling to mathematically eliminate modulo bias.
 */
export function getSecureRandomInt(max: number): number {
  if (max <= 1) return 0;

  const cryptoInstance = getCrypto();
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % max);
  const buffer = new Uint32Array(1);

  let val: number;
  do {
    cryptoInstance.getRandomValues(buffer);
    val = buffer[0];
  } while (val >= limit);

  return val % max;
}

/**
 * Cryptographically secure array shuffler using Fisher-Yates algorithm.
 */
export function secureShuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Filter excluded characters from a character string.
 */
function sanitizeSet(set: string, excludeChars: string, excludeSimilar?: boolean, excludeAmbiguous?: boolean): string {
  const excludeSet = new Set(excludeChars.split(''));

  if (excludeSimilar) {
    for (const c of SIMILAR_CHARS) {
      excludeSet.add(c);
    }
  }

  if (excludeAmbiguous) {
    for (const c of AMBIGUOUS_CHARS) {
      excludeSet.add(c);
    }
  }

  return set
    .split('')
    .filter((char) => !excludeSet.has(char))
    .join('');
}

export interface GenerationResult {
  password: string;
  error?: string;
  poolSize: number;
}

/**
 * Generate a password meeting all options, ensuring at least one character
 * from each enabled category, and without modulo bias.
 */
export function generatePassword(options: GeneratorOptions): GenerationResult {
  const {
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols,
    excludeChars,
    excludeSimilar,
    excludeAmbiguous,
    beginsWith,
    beginsWithType,
    excludeDuplicates,
  } = options;

  if (length < 4) {
    return { password: '', error: 'Password length must be at least 4 characters.', poolSize: 0 };
  }

  // If beginsWith is requested, ensure the selected beginsWith category has available characters
  let beginsWithCandidatePool = '';
  if (beginsWith) {
    const beginsCategory = normalizeBeginsWithType(beginsWithType);
    beginsWithCandidatePool = sanitizeSet(
      CHAR_SETS[beginsCategory],
      excludeChars,
      excludeSimilar,
      excludeAmbiguous
    );
    if (beginsWithCandidatePool.length === 0) {
      return {
        password: '',
        error: `No characters available for the selected "Begins With" category after exclusions.`,
        poolSize: 0,
      };
    }
  }

  // Filter individual sets based on exclusions
  const upperPool = includeUppercase ? sanitizeSet(CHAR_SETS.uppercase, excludeChars, excludeSimilar, excludeAmbiguous) : '';
  const lowerPool = includeLowercase ? sanitizeSet(CHAR_SETS.lowercase, excludeChars, excludeSimilar, excludeAmbiguous) : '';
  const numberPool = includeNumbers ? sanitizeSet(CHAR_SETS.numbers, excludeChars, excludeSimilar, excludeAmbiguous) : '';
  const symbolPool = includeSymbols ? sanitizeSet(CHAR_SETS.symbols, excludeChars, excludeSimilar, excludeAmbiguous) : '';

  const activeCategories: { name: string; pool: string }[] = [];
  if (includeUppercase) activeCategories.push({ name: 'uppercase', pool: upperPool });
  if (includeLowercase) activeCategories.push({ name: 'lowercase', pool: lowerPool });
  if (includeNumbers) activeCategories.push({ name: 'numbers', pool: numberPool });
  if (includeSymbols) activeCategories.push({ name: 'symbols', pool: symbolPool });

  if (activeCategories.length === 0) {
    return {
      password: '',
      error: 'Select at least one character set (Uppercase, Lowercase, Numbers, or Symbols).',
      poolSize: 0,
    };
  }

  // Check if any enabled category became empty due to exclusions
  for (const cat of activeCategories) {
    if (cat.pool.length === 0) {
      return {
        password: '',
        error: `All ${cat.name} characters are excluded. Remove exclusions or select another set.`,
        poolSize: 0,
      };
    }
  }

  // Combine full available character pool
  const fullPool = activeCategories.map((c) => c.pool).join('');
  if (fullPool.length === 0) {
    return {
      password: '',
      error: 'Character pool is empty after applying exclusions.',
      poolSize: 0,
    };
  }

  // Calculate unique character pool size
  const uniquePoolSet = new Set(fullPool.split(''));
  let totalAvailableUniqueChars = uniquePoolSet.size;
  if (beginsWith) {
    const hasExtra = beginsWithCandidatePool.split('').some((c) => !uniquePoolSet.has(c));
    if (hasExtra) {
      totalAvailableUniqueChars += 1;
    }
  }

  if (excludeDuplicates && length > totalAvailableUniqueChars) {
    return {
      password: '',
      error: `Cannot generate password without duplicate characters: requested length (${length}) exceeds available unique characters (${totalAvailableUniqueChars}).`,
      poolSize: totalAvailableUniqueChars,
    };
  }

  const resultChars: string[] = [];
  const usedSet = new Set<string>();

  // 1. Pick starting character if beginsWith is enabled
  if (beginsWith) {
    const idx = getSecureRandomInt(beginsWithCandidatePool.length);
    const firstChar = beginsWithCandidatePool[idx];
    resultChars.push(firstChar);
    if (excludeDuplicates) {
      usedSet.add(firstChar);
    }
  }

  // 2. Guarantee at least one character from each enabled category if length allows
  for (const cat of activeCategories) {
    // If category is already represented by the first character, continue
    if (resultChars.some((c) => cat.pool.includes(c))) {
      continue;
    }
    if (resultChars.length < length) {
      if (excludeDuplicates) {
        const catAvailable = cat.pool.split('').filter((c) => !usedSet.has(c));
        if (catAvailable.length > 0) {
          const idx = getSecureRandomInt(catAvailable.length);
          const char = catAvailable[idx];
          resultChars.push(char);
          usedSet.add(char);
        }
      } else {
        const idx = getSecureRandomInt(cat.pool.length);
        resultChars.push(cat.pool[idx]);
      }
    }
  }

  // 3. Fill remaining length
  if (excludeDuplicates) {
    const remainingPool = fullPool.split('').filter((c) => !usedSet.has(c));
    while (resultChars.length < length) {
      if (remainingPool.length === 0) break;
      const idx = getSecureRandomInt(remainingPool.length);
      const pick = remainingPool[idx];
      remainingPool[idx] = remainingPool[remainingPool.length - 1];
      remainingPool.pop();
      resultChars.push(pick);
      usedSet.add(pick);
    }
  } else {
    while (resultChars.length < length) {
      const idx = getSecureRandomInt(fullPool.length);
      resultChars.push(fullPool[idx]);
    }
  }

  // 4. Cryptographically shuffle so guaranteed characters are randomly placed
  // If beginsWith is enabled, keep index 0 fixed and shuffle only the rest
  let finalPassword: string;
  if (beginsWith) {
    const restShuffled = secureShuffle(resultChars.slice(1));
    finalPassword = [resultChars[0], ...restShuffled].join('');
  } else {
    finalPassword = secureShuffle(resultChars).join('');
  }

  return {
    password: finalPassword,
    poolSize: totalAvailableUniqueChars,
  };
}

export {
  WORD_LIST,
  RANDOM_NUM_SYMBOL_SEPARATOR,
  generatePassphrase,
} from './passphrase';
export type { PassphraseOptions } from './passphrase';

export interface BatchGenerationResult {
  passwords: string[];
  error?: string;
}

export function generateBatch(
  total: number,
  opts: GeneratorOptions
): BatchGenerationResult {
  const list: string[] = [];
  for (let i = 0; i < total; i++) {
    const res = generatePassword(opts);
    if (res.error) {
      return { passwords: [], error: res.error };
    }
    list.push(res.password);
  }
  return { passwords: list };
}
