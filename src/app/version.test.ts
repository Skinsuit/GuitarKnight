// Unit tests for the version label: a knight's weapon and a Roman numeral.
import { describe, expect, it } from 'vitest';
import { VERSION, roman } from './version';

describe('version', () => {
  it('counts updates in Roman numerals', () => {
    expect([1, 2, 3, 4, 5, 9, 10, 14, 19, 40, 90, 400, 1999, 2026].map(roman)).toEqual([
      'I',
      'II',
      'III',
      'IV',
      'V',
      'IX',
      'X',
      'XIV',
      'XIX',
      'XL',
      'XC',
      'CD',
      'MCMXCIX',
      'MMXXVI'
    ]);
  });

  it('is the hero update, Lance VII', () => {
    expect(VERSION).toBe('Lance VII');
  });
});
