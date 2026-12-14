import { describe, expect, it } from 'vitest';
import { LEVEL_TESTS, estimatePlacement, levelTestBySlug, writingBandLevel, type PlacementAnswer } from './placement';
import { examPath } from './exam-content';

const english = levelTestBySlug('english')!;

/** Answers for one block skill: `perBlock[b]` correct out of `size` in block b. */
function blocks(moduleIndex: number, size: number, perBlock: number[]): PlacementAnswer[] {
  return perBlock.flatMap((right, b) =>
    Array.from({ length: size }, (_, i) => ({ moduleIndex, order: b * size + i, isCorrect: i < right })),
  );
}

function essay(score: number, words: number): PlacementAnswer[] {
  return [{ moduleIndex: 4, order: 0, isCorrect: false, writingScore: score, writingWordCount: words }];
}

const skill = (est: ReturnType<typeof estimatePlacement>, name: string) => est.skills.find((s) => s.name === name)!;

describe('block skills', () => {
  it('reaches the highest block sustained at 60%', () => {
    const est = estimatePlacement(english, blocks(0, 10, [10, 9, 7, 4, 2]));
    expect(skill(est, 'Qrammatika').level).toBe('B1');
    expect(skill(est, 'Qrammatika').detail).toBe('32/50');
  });

  it('does not let a passed hard block skip a failed easier one', () => {
    // Lucky on B2 does not count when B1 was failed.
    const est = estimatePlacement(english, blocks(0, 10, [9, 8, 3, 6, 7]));
    expect(skill(est, 'Qrammatika').level).toBe('A2');
  });

  it('falls to Pre-A1 on grammar and "A1 or below" elsewhere when the first block fails', () => {
    const est = estimatePlacement(english, [...blocks(0, 10, [3, 0, 0, 0, 0]), ...blocks(3, 5, [2, 0, 0])]);
    expect(skill(est, 'Qrammatika')).toMatchObject({ level: 'Pre-A1', orBelow: false });
    expect(skill(est, 'Dinləmə')).toMatchObject({ level: 'A1', orBelow: true });
  });

  it('counts unanswered questions as not passed', () => {
    const est = estimatePlacement(english, blocks(2, 5, [3, 3, 3]).filter((a) => a.order < 5));
    expect(skill(est, 'Oxu').level).toBe('A2');
  });
});

describe('writing', () => {
  it('maps the AI band to a level', () => {
    expect(writingBandLevel(2.5)).toBe('A1');
    expect(writingBandLevel(3)).toBe('A2');
    expect(writingBandLevel(4.5)).toBe('B1');
    expect(writingBandLevel(5)).toBe('B1+');
    expect(writingBandLevel(6.5)).toBe('B2');
  });

  it('caps the short picture task at A2', () => {
    const est = estimatePlacement(english, essay(6.5, 65));
    expect(skill(est, 'Yazı').level).toBe('A2');
  });

  it('leaves writing out of the overall level while it is being graded', () => {
    const est = estimatePlacement(english, [
      ...blocks(0, 10, [10, 10, 10, 2, 0]), // B1
      ...blocks(1, 10, [9, 8, 2]),          // B1
      ...blocks(2, 5, [5, 4, 1]),           // B1
      ...blocks(3, 5, [5, 3, 0]),           // B1
      { moduleIndex: 4, order: 0, isCorrect: false, writingPending: true },
    ]);
    expect(skill(est, 'Yazı')).toMatchObject({ level: null, pending: true });
    expect(est.overall).toBe('B1');
  });
});

describe('overall', () => {
  it('is the median skill, lower middle when even, so one strong skill cannot lift it', () => {
    const est = estimatePlacement(english, [
      ...blocks(0, 10, [10, 10, 10, 10, 10]), // B2
      ...blocks(1, 10, [8, 2, 0]),           // A2
      ...blocks(2, 5, [4, 4, 1]),            // B1
      ...blocks(3, 5, [4, 1, 0]),            // A2
      ...essay(4.5, 170),                    // B1
    ]);
    expect(est.overall).toBe('B1');
    expect(est.next?.href).toBe('/exams/english-level/general-english-b1');
  });

  it('flags a near-perfect B2 as possibly higher instead of claiming C1', () => {
    const est = estimatePlacement(english, [
      ...blocks(0, 10, [10, 10, 10, 10, 10]),
      ...blocks(1, 10, [10, 10, 9]),
      ...blocks(2, 5, [5, 5, 5]),
      ...blocks(3, 5, [5, 5, 5]),
      ...essay(7, 180),
    ]);
    expect(est.overall).toBe('B2');
    expect(est.mayBeHigher).toBe(true);
  });
});

describe('routing', () => {
  it('sends every placement exam to its level-test page, not the catalog', () => {
    for (const t of LEVEL_TESTS) {
      expect(examPath({ type: t.type, id: 'anything' })).toBe(`/level-test/${t.slug}`);
    }
    expect(examPath({ type: 'ielts', id: 'ielts-academic-1' })).toBe('/exams/ielts/ielts-academic-1');
  });
});
