// Client-safe: no database imports.
//
// Placement ("find my level") tests: which ones exist, where they live, and how
// an attempt becomes an ESTIMATED level.
//
// ── Why "estimated" ──
//
// The English paper's own teacher guide says it "has not been statistically
// calibrated to CEFR levels". So the level this file produces is a placement
// estimate, worked out from which difficulty blocks a candidate sustains, and
// every surface that shows it must say "təxmini" (estimated). It is not a
// certificate and must never be presented as one.
//
// ── How the estimate works ──
//
// Each objective section is written in difficulty BLOCKS, in order (the teacher
// guide: grammar 1–10, 11–20, … target A1, A2, B1, B1+ and B2; vocabulary,
// reading and listening each "progress from basic to intermediate to more
// demanding tasks"). A skill's level is the highest block reached with every
// block up to it passed at PASS_RATE or better: "the highest sustained
// performance", in the guide's words. Writing comes from the AI band. The
// overall level is the median of the skills, lower middle when even, so one
// strong skill cannot lift the whole result.

import type { ExamType } from './exam-types';

/* ───────────────────────────── the scale ───────────────────────────── */

export const PLACEMENT_LEVELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B1+', 'B2'] as const;
export type PlacementLevel = typeof PLACEMENT_LEVELS[number];

const rank = (l: PlacementLevel) => PLACEMENT_LEVELS.indexOf(l);

/** Short Azerbaijani description per level, for the result card. */
export const LEVEL_DESCRIPTIONS: Record<PlacementLevel, string> = {
  'Pre-A1': 'Başlanğıc: tanış sözləri tanıyır, sadə göstərişləri izləyirsiniz.',
  A1: 'Ad, qiymət və vaxt kimi əsas detalları anlayır, sadə ifadələrlə cavab verirsiniz.',
  A2: 'Qısa gündəlik mesajları anlayır, gündəlik işlər və planlar barədə danışırsınız.',
  B1: 'Tanış mövzuların əsas fikrini izləyir, seçimlərinizi səbəblə izah edirsiniz.',
  'B1+': 'Alternativləri müqayisə edir, nümunə gətirir, dolayı fikirləri izah edirsiniz.',
  B2: 'Mürəkkəb mətnləri və dolayı rəyləri anlayır, balanslı arqument qurursunuz.',
};

/* ─────────────────────────── the tests ─────────────────────────── */

interface BlockSkill {
  kind: 'blocks';
  moduleIndex: number;
  /** Display name, in Azerbaijani. */
  name: string;
  blockSize: number;
  /** The level each block targets, easiest first. */
  levels: readonly PlacementLevel[];
  /** What failing the first block means. */
  floor: PlacementLevel;
}

interface WritingSkill {
  kind: 'writing';
  moduleIndex: number;
  name: string;
  /**
   * Below this many words the candidate wrote the short picture task, not the
   * essay. The guide: "A high score on A cannot establish essay-writing
   * ability", so the writing level is capped at `shortTaskCap`.
   */
  essayMinWords: number;
  shortTaskCap: PlacementLevel;
}

export type PlacementSkill = BlockSkill | WritingSkill;

export interface LevelTest {
  /** URL segment: /level-test/<slug>. English, like every route. */
  slug: string;
  /** "İngilis dili" — the language, in Azerbaijani. */
  language: string;
  type: ExamType;
  skills: readonly PlacementSkill[];
  /** Practice paper (by id) or hub to suggest for an overall level. */
  next: Partial<Record<PlacementLevel, { label: string; href: string }>>;
}

export const LEVEL_TESTS: readonly LevelTest[] = [
  {
    slug: 'english',
    language: 'İngilis dili',
    type: 'placement_english',
    skills: [
      { kind: 'blocks', moduleIndex: 0, name: 'Qrammatika', blockSize: 10, levels: ['A1', 'A2', 'B1', 'B1+', 'B2'], floor: 'Pre-A1' },
      { kind: 'blocks', moduleIndex: 1, name: 'Lüğət', blockSize: 10, levels: ['A2', 'B1', 'B2'], floor: 'A1' },
      { kind: 'blocks', moduleIndex: 2, name: 'Oxu', blockSize: 5, levels: ['A2', 'B1', 'B2'], floor: 'A1' },
      { kind: 'blocks', moduleIndex: 3, name: 'Dinləmə', blockSize: 5, levels: ['A2', 'B1', 'B2'], floor: 'A1' },
      { kind: 'writing', moduleIndex: 4, name: 'Yazı', essayMinWords: 100, shortTaskCap: 'A2' },
    ],
    next: {
      'Pre-A1': { label: 'A1 sınağı', href: '/exams/english-level/general-english-a1' },
      A1: { label: 'A1 sınağı', href: '/exams/english-level/general-english-a1' },
      A2: { label: 'A2 sınağı', href: '/exams/english-level/general-english-a2' },
      B1: { label: 'B1 sınağı', href: '/exams/english-level/general-english-b1' },
      'B1+': { label: 'B1 sınağı', href: '/exams/english-level/general-english-b1' },
      B2: { label: 'IELTS sınaqları', href: '/exams/ielts' },
    },
  },
];

export function levelTestBySlug(slug: string): LevelTest | undefined {
  return LEVEL_TESTS.find((t) => t.slug === slug);
}

export function levelTestForType(type: string): LevelTest | undefined {
  return LEVEL_TESTS.find((t) => t.type === type);
}

export function levelTestPath(test: Pick<LevelTest, 'slug'>): string {
  return `/level-test/${test.slug}`;
}

/* ─────────────────────────── the estimate ─────────────────────────── */

/** A block counts as passed at 60% or better: 6 of 10, 3 of 5. */
export const PASS_RATE = 0.6;

/** Writing band (0–9, from the AI grader) → level. */
export function writingBandLevel(band: number): PlacementLevel {
  if (band >= 6) return 'B2';
  if (band >= 5) return 'B1+';
  if (band >= 4) return 'B1';
  if (band >= 3) return 'A2';
  return 'A1';
}

export interface PlacementAnswer {
  moduleIndex: number;
  /** Position within the module, 0-based. */
  order: number;
  isCorrect: boolean;
  writingScore?: number;
  writingWordCount?: number;
  writingPending?: boolean;
}

export interface SkillEstimate {
  name: string;
  level: PlacementLevel | null;
  /** True when the candidate did not pass even the first block: "this or below". */
  orBelow: boolean;
  /** Correct / total for block skills; the band for writing. */
  detail: string;
  /** Writing still with the grader, or not attempted. */
  pending: boolean;
}

export interface PlacementEstimate {
  overall: PlacementLevel | null;
  skills: SkillEstimate[];
  /**
   * Overall B2 with near-perfect top blocks: the paper cannot establish C1
   * (the guide sends such candidates to a separate advanced assessment), so
   * the result says so rather than overstating.
   */
  mayBeHigher: boolean;
  next?: { label: string; href: string };
}

function blockEstimate(skill: BlockSkill, answers: readonly PlacementAnswer[]): SkillEstimate & { topRate: number } {
  const mine = answers.filter((a) => a.moduleIndex === skill.moduleIndex);
  const total = skill.blockSize * skill.levels.length;
  const correct = mine.filter((a) => a.isCorrect).length;

  let reached = 0;
  let topRate = 0;
  for (let b = 0; b < skill.levels.length; b++) {
    const inBlock = mine.filter((a) => Math.floor(a.order / skill.blockSize) === b);
    const rate = inBlock.filter((a) => a.isCorrect).length / skill.blockSize;
    if (b === skill.levels.length - 1) topRate = rate;
    if (rate >= PASS_RATE && reached === b) reached = b + 1;
  }

  const level = reached === 0 ? skill.floor : skill.levels[reached - 1];
  return {
    name: skill.name,
    level,
    orBelow: reached === 0 && skill.floor !== 'Pre-A1',
    detail: `${correct}/${total}`,
    pending: false,
    topRate,
  };
}

function writingEstimate(skill: WritingSkill, answers: readonly PlacementAnswer[]): SkillEstimate {
  const mine = answers.filter((a) => a.moduleIndex === skill.moduleIndex);
  const graded = mine.filter((a) => !a.writingPending && typeof a.writingScore === 'number' && (a.writingWordCount ?? 0) > 0);
  if (graded.length === 0) {
    return { name: skill.name, level: null, orBelow: false, detail: mine.some((a) => a.writingPending) ? 'yoxlanılır' : 'yazılmayıb', pending: true };
  }
  const best = graded.reduce((a, b) => ((b.writingScore ?? 0) > (a.writingScore ?? 0) ? b : a));
  let level = writingBandLevel(best.writingScore ?? 0);
  if ((best.writingWordCount ?? 0) < skill.essayMinWords && rank(level) > rank(skill.shortTaskCap)) {
    level = skill.shortTaskCap;
  }
  return { name: skill.name, level, orBelow: false, detail: `${(best.writingScore ?? 0).toFixed(1)} bal`, pending: false };
}

/** The estimate for one attempt. Pure: the caller supplies the answers. */
export function estimatePlacement(test: LevelTest, answers: readonly PlacementAnswer[]): PlacementEstimate {
  const blockSkills: Array<SkillEstimate & { topRate?: number }> = [];
  for (const skill of test.skills) {
    blockSkills.push(skill.kind === 'blocks' ? blockEstimate(skill, answers) : writingEstimate(skill, answers));
  }

  const ranks = blockSkills
    .filter((s): s is SkillEstimate & { level: PlacementLevel } => s.level !== null)
    .map((s) => rank(s.level))
    .sort((a, b) => a - b);
  const overall = ranks.length === 0 ? null : PLACEMENT_LEVELS[ranks[Math.floor((ranks.length - 1) / 2)]];

  const tops = blockSkills.filter((s) => typeof s.topRate === 'number').map((s) => s.topRate!);
  const mayBeHigher = overall === 'B2' && tops.length > 0 && tops.every((r) => r >= 0.9);

  return {
    overall,
    skills: blockSkills.map(({ topRate: _topRate, ...s }) => s),
    mayBeHigher,
    next: overall ? test.next[overall] : undefined,
  };
}
