import { describe, it, expect } from 'vitest';
import {
  analyzePassword,
  formatDuration,
  LARGE_YEAR_SCALES,
  GUESSES_PER_SEC_OFFLINE,
} from '../analysis';

describe('Password Auditor Analysis Engine', () => {
  it('returns empty vulnerabilities and guidance for empty input', () => {
    const analysis = analyzePassword('');
    expect(analysis.vulnerabilities).toBeDefined();
    expect(analysis.recommendations).toBeDefined();
    expect(analysis.vulnerabilities.length).toBe(0);
    expect(analysis.recommendations.length).toBeGreaterThan(0);
  });

  it('detects critical breach vulnerability for known leaked passwords', () => {
    const analysis = analyzePassword('password');
    const breachedVuln = analysis.vulnerabilities.find((v) => v.id === 'breached');
    expect(breachedVuln).toBeDefined();
    expect(breachedVuln?.severity).toBe('critical');

    const breachRec = analysis.recommendations.find((r) => r.id === 'replace-breached');
    expect(breachRec).toBeDefined();
    expect(breachRec?.priority).toBe('high');
  });

  it('flags short length as critical when < 8 and high when < 12', () => {
    const analysisShort = analyzePassword('abc1!');
    expect(analysisShort.vulnerabilities.some((v) => v.id === 'length-critical')).toBe(true);

    const analysisMedium = analyzePassword('Abc1!def2');
    expect(analysisMedium.vulnerabilities.some((v) => v.id === 'length-short')).toBe(true);
    expect(analysisMedium.recommendations.some((r) => r.id === 'extend-length')).toBe(true);
  });

  it('detects sequential characters and character repetition', () => {
    const analysisSeq = analyzePassword('MyPassword123');
    expect(analysisSeq.vulnerabilities.some((v) => v.id === 'sequential-characters')).toBe(true);

    const analysisRep = analyzePassword('MyPaaaassword!');
    expect(analysisRep.vulnerabilities.some((v) => v.id === 'repeated-characters')).toBe(true);
  });

  it('detects missing character sets (no symbols, no numbers)', () => {
    const analysis = analyzePassword('OnlyLettersHere');
    expect(analysis.vulnerabilities.some((v) => v.id === 'missing-symbols')).toBe(true);
    expect(analysis.vulnerabilities.some((v) => v.id === 'missing-numbers')).toBe(true);
    expect(analysis.recommendations.some((r) => r.id === 'add-symbols')).toBe(true);
    expect(analysis.recommendations.some((r) => r.id === 'add-numbers')).toBe(true);
  });

  it('provides clean all-clear state for strong cryptographically sound passwords', () => {
    const analysis = analyzePassword('K8#mP$2vL9!xQ4&w');
    expect(analysis.vulnerabilities.length).toBe(0);
    expect(analysis.recommendations.some((r) => r.id === 'strong-baseline')).toBe(true);
    expect(analysis.warnings.length).toBe(0);
    expect(analysis.suggestions).toEqual([]);
  });

  it('only returns actionable suggestions and does not include strong character distribution text', () => {
    // Password with upper, lower, symbol and length 16, but missing numbers
    const analysis = analyzePassword('MyStrongPassword!');
    expect(analysis.suggestions).toEqual(['Include numerical digits (0–9).']);
  });

  describe('Astronomical Year Scales in Time to Crack', () => {
    it('contains all 104 scale definitions from thousand up to ducentillion (10^309)', () => {
      expect(LARGE_YEAR_SCALES.length).toBe(104);
      expect(LARGE_YEAR_SCALES[0]).toEqual({ exp: 309, name: 'ducentillion', max: 1000 });
      expect(LARGE_YEAR_SCALES[1]).toEqual({ exp: 306, name: 'uncentillion', max: 1000 });
      expect(LARGE_YEAR_SCALES[2]).toEqual({ exp: 303, name: 'centillion', max: 1000 });
      expect(LARGE_YEAR_SCALES.find((s) => s.exp === 100)?.name).toBe('googol');
      expect(LARGE_YEAR_SCALES.find((s) => s.exp === 99)?.name).toBe('duotrigintillion');
      expect(LARGE_YEAR_SCALES.find((s) => s.exp === 18)?.name).toBe('quintillion');
      expect(LARGE_YEAR_SCALES[LARGE_YEAR_SCALES.length - 1]).toEqual({ exp: 3, name: 'thousand', max: 1000 });
    });

    it('formats duration with named scales (quintillion, sextillion, septillion, etc.)', () => {
      const SECONDS_IN_YEAR = 365.25 * 86400;
      expect(formatDuration(1e18 * SECONDS_IN_YEAR)).toBe('1.0 quintillion years');
      expect(formatDuration(5.4e21 * SECONDS_IN_YEAR)).toBe('5.4 sextillion years');
      expect(formatDuration(2.8e24 * SECONDS_IN_YEAR)).toBe('2.8 septillion years');
      expect(formatDuration(7.1e27 * SECONDS_IN_YEAR)).toBe('7.1 octillion years');
      expect(formatDuration(3.3e30 * SECONDS_IN_YEAR)).toBe('3.3 nonillion years');
      expect(formatDuration(9.5e33 * SECONDS_IN_YEAR)).toBe('9.5 decillion years');
    });

    it('formats googol, centillion, and ducentillion years properly', () => {
      // Using entropy calculations
      // logYears = (E - 1) * log10(2) - log10(guessesPerSec) - log10(secondsInYear)
      // For logYears = 100 (googol): (E - 1) * 0.30103 = 118.4991 => E ~= 394.65
      const googolCrack = formatDuration(Infinity, 394.65, GUESSES_PER_SEC_OFFLINE);
      expect(googolCrack).toBe('1.0 googol years');

      // For logYears = 303 (centillion): E ~= 1069
      const centillionCrack = formatDuration(Infinity, 1069, GUESSES_PER_SEC_OFFLINE);
      expect(centillionCrack).toBe('1.0 centillion years');

      // For logYears = 309 (ducentillion): E ~= 1089
      const ducentillionCrack = formatDuration(Infinity, 1089, GUESSES_PER_SEC_OFFLINE);
      expect(ducentillionCrack).toBe('1.1 ducentillion years');
    });

    it('rolls over near boundaries without awkwardly printing 1000.0', () => {
      const SECONDS_IN_YEAR = 365.25 * 86400;
      expect(formatDuration(999960 * SECONDS_IN_YEAR)).toBe('1.0 million years');
    });

    it('returns named large year scales for strong passwords instead of premature Ducentillions of centuries', () => {
      // 20-char random password
      const analysis20 = analyzePassword('8#mP$2vL9!xQ4&wK3@jZ');
      expect(analysis20.crackTimeOffline).toMatch(/(quintillion|sextillion|septillion|octillion) years/);

      // 32-char random password
      const analysis32 = analyzePassword('8#mP$2vL9!xQ4&wK3@jZ8#mP$2vL9!xQ');
      expect(analysis32.crackTimeOffline).toMatch(/(tredecillion|sexdecillion|vigintillion) years/);
      expect(analysis32.crackTimeOffline).not.toBe('Ducentillions of centuries');

      // 50-char random password with distinct characters
      const analysis50 = analyzePassword('kP9$vL2#mQ8!xW4&zR7*bN1^yT6@cD3(eF5)gH0_jM=qS+uA~');
      expect(analysis50.crackTimeOffline).toMatch(/quattuorvigintillion years/);
      expect(analysis50.crackTimeOffline).not.toBe('Ducentillions of centuries');
    });
  });
});
