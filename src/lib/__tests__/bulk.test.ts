import { describe, it, expect } from 'vitest';
import { generateBatch, GeneratorOptions } from '@/lib/crypto';
import { calculateAverageEntropy, analyzePassword } from '@/lib/analysis';

describe('Bulk Generator Batch Engine', () => {
  const defaultOpts: GeneratorOptions = {
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeChars: '',
  };

  it('generates exact batch count of passwords with requested length', () => {
    const res = generateBatch(10, defaultOpts);
    expect(res.error).toBeUndefined();
    expect(res.passwords).toHaveLength(10);
    res.passwords.forEach((pwd) => expect(pwd).toHaveLength(16));
  });

  it('honors excluded characters across all batch passwords', () => {
    const res = generateBatch(15, { ...defaultOpts, excludeChars: 'abcABC123' });
    expect(res.error).toBeUndefined();
    res.passwords.forEach((pwd) => {
      expect(/[abcABC123]/.test(pwd)).toBe(false);
    });
  });

  it('honors beginsWith category across all batch passwords', () => {
    const res = generateBatch(10, {
      ...defaultOpts,
      beginsWith: true,
      beginsWithType: 'numbers',
    });
    expect(res.error).toBeUndefined();
    res.passwords.forEach((pwd) => {
      expect(/^[0-9]/.test(pwd)).toBe(true);
    });
  });

  it('honors excludeDuplicates across all batch passwords', () => {
    const res = generateBatch(10, {
      ...defaultOpts,
      length: 20,
      excludeDuplicates: true,
    });
    expect(res.error).toBeUndefined();
    res.passwords.forEach((pwd) => {
      expect(new Set(pwd.split('')).size).toBe(20);
    });
  });

  it('returns error when constraints cannot be met', () => {
    const res = generateBatch(5, {
      ...defaultOpts,
      length: 100,
      excludeDuplicates: true,
    });
    expect(res.error).toBeDefined();
    expect(res.passwords).toHaveLength(0);
  });

  it('calculates average entropy correctly for generated batches', () => {
    expect(calculateAverageEntropy([])).toBe(0);

    const batch = generateBatch(5, defaultOpts).passwords;
    const individualEntropies = batch.map((p) => analyzePassword(p).entropy);
    const expectedAvg = Number(
      (individualEntropies.reduce((a, b) => a + b, 0) / batch.length).toFixed(1)
    );

    expect(calculateAverageEntropy(batch)).toBe(expectedAvg);
    expect(calculateAverageEntropy(batch)).toBeGreaterThan(0);
  });
});
