// Unit tests for the reading-level helper used to keep the course's wording easy.
import { describe, expect, it } from 'vitest';
import { reading, sentences, syllables } from './readability';

describe('readability', () => {
  it('counts syllables well enough', () => {
    expect(['strum', 'guitar', 'melody', 'chorus', 'makes', 'played'].map(syllables)).toEqual([1, 2, 3, 2, 1, 1]);
  });

  it('splits sentences and leaves out chord names and numbers', () => {
    expect(sentences('Play C and G7. Then strum 4 times!')).toEqual([
      ['Play', 'and'],
      ['Then', 'strum', 'times']
    ]);
  });

  it('easy text reads at a low grade; long, wordy text at a high one', () => {
    expect(reading('Sit up tall. Strum from your wrist. Keep the beat.').grade).toBeLessThan(2);
    const hard = reading(
      'Consequently, the instrumentalist should systematically coordinate articulation and synchronization throughout every performance opportunity available.'
    );
    expect(hard.grade).toBeGreaterThan(12);
    expect(hard.longest).toBe(14);
  });
});
