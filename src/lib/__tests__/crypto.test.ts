import { describe, it, expect } from 'vitest';
import {
  generatePassword,
  getSecureRandomInt,
  generatePassphrase,
  RANDOM_NUM_SYMBOL_SEPARATOR,
  CHAR_SETS,
} from '../crypto';
import { analyzePassword, formatDuration } from '../analysis';

describe('PassPlex Cryptographic Engine', () => {
  it('generates secure random integers within range', () => {
    for (let i = 0; i < 500; i++) {
      const val = getSecureRandomInt(10);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(10);
    }
  });

  it('generates password with exact requested length across boundaries (4 to 512)', () => {
    [4, 5, 8, 16, 24, 32, 64, 128, 256, 512].forEach((len) => {
      const res = generatePassword({
        length: len,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeChars: '',
      });
      expect(res.error).toBeUndefined();
      expect(res.password.length).toBe(len);
    });
  });

  it('guarantees at least one character from each enabled category', () => {
    for (let i = 0; i < 50; i++) {
      const res = generatePassword({
        length: 16,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeChars: '',
      });

      const hasUpper = /[A-Z]/.test(res.password);
      const hasLower = /[a-z]/.test(res.password);
      const hasNum = /[0-9]/.test(res.password);
      const hasSym = /[!@#$%^&*()_+\-=[\]{}|;:,.<>?/~]/.test(res.password);

      expect(hasUpper).toBe(true);
      expect(hasLower).toBe(true);
      expect(hasNum).toBe(true);
      expect(hasSym).toBe(true);
    }
  });

  it('works when only one single character category is enabled (e.g. PIN numbers only)', () => {
    const res = generatePassword({
      length: 8,
      includeUppercase: false,
      includeLowercase: false,
      includeNumbers: true,
      includeSymbols: false,
      excludeChars: '',
    });

    expect(res.error).toBeUndefined();
    expect(res.password.length).toBe(8);
    expect(/^\d+$/.test(res.password)).toBe(true);
  });

  it('strictly excludes user-defined characters', () => {
    const exclude = 'abcABC123!@#';
    for (let i = 0; i < 50; i++) {
      const res = generatePassword({
        length: 64,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeChars: exclude,
      });

      for (const char of exclude) {
        expect(res.password.includes(char)).toBe(false);
      }
    }
  });

  it('handles "exclude similar" and "exclude ambiguous" filters correctly', () => {
    const res = generatePassword({
      length: 48,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
      excludeChars: '',
      excludeSimilar: true,
      excludeAmbiguous: true,
    });

    // Similar characters: i, l, 1, L, o, 0, O
    const similar = ['i', 'l', '1', 'L', 'o', '0', 'O'];
    for (const s of similar) {
      expect(res.password.includes(s)).toBe(false);
    }
  });

  it('handles error gracefully when all categories are disabled', () => {
    const res = generatePassword({
      length: 16,
      includeUppercase: false,
      includeLowercase: false,
      includeNumbers: false,
      includeSymbols: false,
      excludeChars: '',
    });

    expect(res.error).toBeDefined();
    expect(res.password).toBe('');
  });

  it('handles error when exclusions wipe out a selected category', () => {
    const res = generatePassword({
      length: 16,
      includeUppercase: false,
      includeLowercase: false,
      includeNumbers: true,
      includeSymbols: false,
      excludeChars: '0123456789',
    });

    expect(res.error).toBeDefined();
    expect(res.password).toBe('');
  });

  it('enforces "beginsWith" rule across all 4 category types', () => {
    const cases: { type: any; regex: RegExp }[] = [
      { type: 'uppercase', regex: /^[A-Z]/ },
      { type: 'A-Z', regex: /^[A-Z]/ },
      { type: 'lowercase', regex: /^[a-z]/ },
      { type: 'a-z', regex: /^[a-z]/ },
      { type: 'numbers', regex: /^[0-9]/ },
      { type: '0-9', regex: /^[0-9]/ },
      { type: 'symbols', regex: /^[^A-Za-z0-9]/ },
      { type: '!@#$', regex: /^[^A-Za-z0-9]/ },
    ];

    for (const { type, regex } of cases) {
      for (let i = 0; i < 15; i++) {
        const res = generatePassword({
          length: 16,
          includeUppercase: true,
          includeLowercase: true,
          includeNumbers: true,
          includeSymbols: true,
          excludeChars: '',
          beginsWith: true,
          beginsWithType: type,
        });

        expect(res.error).toBeUndefined();
        expect(res.password.length).toBe(16);
        expect(regex.test(res.password)).toBe(true);
      }
    }
  });

  it('returns an error when the selected "beginsWith" category is completely excluded', () => {
    const res = generatePassword({
      length: 16,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
      excludeChars: '0123456789',
      beginsWith: true,
      beginsWithType: '0-9',
    });

    expect(res.error).toMatch(/begins with/i);
    expect(res.password).toBe('');
  });

  it('strictly excludes duplicate characters when excludeDuplicates is enabled', () => {
    for (let i = 0; i < 25; i++) {
      const res = generatePassword({
        length: 24,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeChars: '',
        excludeDuplicates: true,
      });

      expect(res.error).toBeUndefined();
      expect(res.password.length).toBe(24);
      const uniqueCount = new Set(res.password.split('')).size;
      expect(uniqueCount).toBe(24);
    }
  });

  it('returns an error when requested length exceeds available unique characters', () => {
    const res = generatePassword({
      length: 15,
      includeUppercase: false,
      includeLowercase: false,
      includeNumbers: true, // only 10 unique digits (0-9)
      includeSymbols: false,
      excludeChars: '',
      excludeDuplicates: true,
    });

    expect(res.error).toMatch(/duplicate/i);
    expect(res.password).toBe('');
  });

  it('satisfies both "beginsWith" and "excludeDuplicates" concurrently', () => {
    for (let i = 0; i < 20; i++) {
      const res = generatePassword({
        length: 20,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeChars: '',
        beginsWith: true,
        beginsWithType: 'A-Z',
        excludeDuplicates: true,
      });

      expect(res.error).toBeUndefined();
      expect(res.password.length).toBe(20);
      expect(/^[A-Z]/.test(res.password)).toBe(true);
      expect(new Set(res.password.split('')).size).toBe(20);
    }
  });

  it('supports "beginsWith" even when the category is disabled in general character sets', () => {
    for (let i = 0; i < 20; i++) {
      const res = generatePassword({
        length: 8,
        includeUppercase: false, // disabled in main sets
        includeLowercase: false,
        includeNumbers: true, // only numbers enabled
        includeSymbols: false,
        excludeChars: '',
        beginsWith: true,
        beginsWithType: 'A-Z',
      });

      expect(res.error).toBeUndefined();
      expect(res.password.length).toBe(8);
      expect(/^[A-Z]/.test(res.password)).toBe(true);
      expect(/^[A-Z]\d{7}$/.test(res.password)).toBe(true);
    }
  });

  it('handles short passwords (length 4) with all 4 categories and duplicate exclusion', () => {
    for (let i = 0; i < 20; i++) {
      const res = generatePassword({
        length: 4,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        excludeChars: '',
        excludeDuplicates: true,
      });

      expect(res.error).toBeUndefined();
      expect(res.password.length).toBe(4);
      expect(new Set(res.password.split('')).size).toBe(4);
      expect(/[A-Z]/.test(res.password)).toBe(true);
      expect(/[a-z]/.test(res.password)).toBe(true);
      expect(/[0-9]/.test(res.password)).toBe(true);
      expect(/[^A-Za-z0-9]/.test(res.password)).toBe(true);
    }
  });

  it('generates high-entropy passphrases with custom separators and capitalization', () => {
    const pass = generatePassphrase({
      wordsCount: 4,
      separator: '-',
      capitalize: true,
      includeNumber: true,
    });

    const parts = pass.split('-');
    expect(parts.length).toBe(5); // 4 words + 1 number
    expect(Number(parts[4])).toBeGreaterThanOrEqual(100);
  });

  it('supports generating passphrases with minimum 2 words and up to 16 words', () => {
    const passMin = generatePassphrase({
      wordsCount: 2,
      separator: '-',
      capitalize: false,
      includeNumber: false,
    });
    expect(passMin.split('-')).toHaveLength(2);

    const pass = generatePassphrase({
      wordsCount: 16,
      separator: '-',
      capitalize: false,
      includeNumber: false,
    });

    const parts = pass.split('-');
    expect(parts.length).toBe(16);
  });

  it('supports arbitrary custom separators including multi-character, symbols, and empty string', () => {
    // Multi-character separator
    const multiSepPass = generatePassphrase({
      wordsCount: 3,
      separator: ' :: ',
      capitalize: false,
      includeNumber: true,
    });
    const multiParts = multiSepPass.split(' :: ');
    expect(multiParts).toHaveLength(4); // 3 words + 1 number
    expect(Number(multiParts[3])).toBeGreaterThanOrEqual(100);

    // Custom symbol separator
    const symbolPass = generatePassphrase({
      wordsCount: 4,
      separator: '+',
      capitalize: false,
      includeNumber: false,
    });
    const symbolParts = symbolPass.split('+');
    expect(symbolParts).toHaveLength(4);

    // Empty separator
    const emptyPass = generatePassphrase({
      wordsCount: 3,
      separator: '',
      capitalize: false,
      includeNumber: false,
    });
    expect(emptyPass.length).toBeGreaterThan(0);
    expect(emptyPass).not.toContain(' ');

    // Comma separator
    const commaPass = generatePassphrase({
      wordsCount: 4,
      separator: ',',
      capitalize: true,
      includeNumber: true,
    });
    const commaParts = commaPass.split(',');
    expect(commaParts).toHaveLength(5);
    expect(Number(commaParts[4])).toBeGreaterThanOrEqual(100);
  });

  it('generates passphrases using numbers and symbols as two-character separators (one number, one symbol)', () => {
    // Escape special regex characters including hyphen
    const symbolEscaped = CHAR_SETS.symbols.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const sepRegex = new RegExp(`[0-9][${symbolEscaped}]`, 'g');

    for (let i = 0; i < 30; i++) {
      const wordsCount = 4;
      const pass = generatePassphrase({
        wordsCount,
        separator: RANDOM_NUM_SYMBOL_SEPARATOR,
        capitalize: true,
        includeNumber: false,
      });

      // Matches all two-character number+symbol separators
      const matches = pass.match(sepRegex);
      expect(matches).not.toBeNull();
      // Between N words there are N - 1 separators
      expect(matches?.length).toBe(wordsCount - 1);

      // Verify each separator is exactly 2 characters: 1 digit + 1 symbol
      matches?.forEach((sep) => {
        expect(sep.length).toBe(2);
        expect(/[0-9]/.test(sep[0])).toBe(true);
        expect(CHAR_SETS.symbols.includes(sep[1])).toBe(true);
      });

      // Verify split yields the original words (each capitalized)
      const words = pass.split(new RegExp(`[0-9][${symbolEscaped}]`));
      expect(words).toHaveLength(wordsCount);
      words.forEach((w) => {
        expect(w.length).toBeGreaterThan(0);
        expect(/^[A-Z][a-z]+$/.test(w)).toBe(true);
      });
    }

    // Verify behavior when includeNumber is true
    const passWithNum = generatePassphrase({
      wordsCount: 3,
      separator: RANDOM_NUM_SYMBOL_SEPARATOR,
      capitalize: false,
      includeNumber: true,
    });
    const matchesWithNum = passWithNum.match(sepRegex);
    expect(matchesWithNum?.length).toBe(3); // 2 between words + 1 before trailing number
    const parts = passWithNum.split(new RegExp(`[0-9][${symbolEscaped}]`));
    expect(parts).toHaveLength(4);
    expect(Number(parts[3])).toBeGreaterThanOrEqual(100);
  });
});

describe('PassPlex Security Analysis Engine', () => {
  it('correctly categorizes strength levels and entropy', () => {
    const veryWeak = analyzePassword('123');
    expect(veryWeak.strengthLevel).toBe('Very Weak');
    expect(veryWeak.entropy).toBeLessThan(36);

    const strong = analyzePassword('K8#mP2$xL9!vQ4*z');
    expect(strong.strengthLevel).toMatch(/Strong|Very Strong/);
    expect(strong.entropy).toBeGreaterThanOrEqual(80);
    expect(strong.checks.hasStrongLength).toBe(true);
    expect(strong.checks.hasDiverseMix).toBe(true);
  });

  it('handles empty or blank password string safely', () => {
    const empty = analyzePassword('');
    expect(empty.length).toBe(0);
    expect(empty.entropy).toBe(0);
    expect(empty.strengthScore).toBe(0);
    expect(empty.strengthLevel).toBe('Very Weak');
  });

  it('accurately parses character breakdown and composition', () => {
    const analysis = analyzePassword('Aa1!');
    expect(analysis.composition.uppercase).toBe(1);
    expect(analysis.composition.lowercase).toBe(1);
    expect(analysis.composition.numbers).toBe(1);
    expect(analysis.composition.symbols).toBe(1);
    expect(analysis.composition.unique).toBe(4);
  });

  it('penalizes repeated and sequential characters', () => {
    const repetitive = analyzePassword('AAAAAAAAAAAA1111');
    const diverse = analyzePassword('Ab7#kQ2$mX9!vL4*');
    expect(repetitive.entropy).toBeLessThan(diverse.entropy);
  });

  it('formats cracking duration properly across scale', () => {
    expect(formatDuration(0.0005)).toContain('Instant');
    expect(formatDuration(30)).toBe('30 seconds');
    expect(formatDuration(180)).toBe('3 minutes');
    expect(formatDuration(3600)).toBe('1 hour');
    expect(formatDuration(7200)).toBe('2 hours');
    expect(formatDuration(86400 * 40)).toBe('1 month');
    expect(formatDuration(86400 * 365.25 * 50)).toBe('50 years');
    expect(formatDuration(86400 * 365.25 * 5_000_000)).toBe('5.0 million years');
    expect(formatDuration(Infinity)).toBe('Ducentillions of centuries');
  });

  it('correctly calculates crack time for ultra-high entropy passwords', () => {
    const ultraLong = 'ZfHl46aJ#xZoC/twE[A^VU(J]RYC=f1.L4j,?%2}FlUf]QoLQmMK}OBz!)!&r$3eaimux44jZ=,4no*5PTQP.!oTDbqf53FczO^wb!=K=%IuGIx4uq)r>;c)N6{;o|jGwKjBJGm!~OIF>.FZ$;3x|ik7_wpJqLMH{i_8ZBXP)y_L[F0na<Zy4=e=z<}P#|.Eorre30uHOiEH,qVu7a(H;AN#ts_R,,9h6^3o7{u8Wkjs,f01#^[V!lq^j8I2-gl^Xt{leX[4Qa/Q#/5U@rfV{mHKLEs{7I1E$v(/ePVj}E8PL:@*Vts|Nyy3bf$S!H4fYEPv(P5W7g7Bb]u)gLQ[Ey~P9n7w?s,7v-fEs.d#BJt8L$hs~vux~>SNhcjo_KzTDI#fG}_k08*sj;/NPVfrz@U=RBgo-E^=g>B:~CLm{yKBPu!J%={}hs>>#<]q#;2ge.)hYD4am/#LQdV2r1}1OIl.j>*L:4Th4ov%iUBgx9er9po{S3-F/Hi4rM@_00>F';
    const result = analyzePassword(ultraLong);
    expect(result.entropy).toBeGreaterThan(256);
    expect(result.crackTimeOffline).toBe('Ducentillions of centuries');
    expect(result.crackTimeOnline).toBe('Ducentillions of centuries');
  });
});
