// Client-safe constants — no Mongoose imports

/** transactionId prefix marking a Purchase as a free admin grant, not a real payment. */
export const ADMIN_GRANT_PREFIX = 'ADMIN-GRANT';

/**
 * The single source of truth for exam types.
 *
 * Everything that validates, stores, or displays an exam type derives from this
 * list: the Exam + UserSettings schemas, the admin create/edit validator, the
 * JSON importer, the admin form dropdown, and the public catalog filter. Adding
 * a type here makes it usable everywhere at once — previously these lists had
 * drifted apart, so `dim`/`gre` exams were storable but not creatable/editable.
 */
export const EXAM_TYPES = [
  { value: 'sat',              label: 'SAT' },
  { value: 'ielts',            label: 'IELTS' },
  { value: 'toefl',            label: 'TOEFL' },
  /*
   * The stored value stays `dim`; only the label moved.
   *
   * DİM is the agency that administers the paper, not the paper's name, and
   * nobody searches for an agency — the queries are "buraxılış imtahanı" and
   * "qəbul imtahanı". Renaming the VALUE would be a data migration for no gain,
   * so the search-facing wording lives in the label and in `exam-content.ts`.
   */
  { value: 'dim',              label: 'Buraxılış / Qəbul' },
  { value: 'masters',          label: 'Magistratura' },
  { value: 'driving',          label: 'Sürücülük vəsiqəsi' },
  { value: 'gre',              label: 'GRE' },
  { value: 'general_english',  label: 'General English (CEFR)' },
  /*
   * Placement ("find my level") tests: one per language. Not practice papers,
   * so they live outside the catalog at /level-test/<language> (see
   * `PLACEMENT_EXAM_TYPES` and lib/domain/placement.ts), but they are ordinary
   * exams to the engine: same session, grading and results.
   */
  { value: 'placement_english', label: 'Səviyyə testi — İngilis dili' },
] as const;

export type ExamType = typeof EXAM_TYPES[number]['value'];

export const EXAM_TYPE_VALUES = EXAM_TYPES.map(t => t.value) as readonly ExamType[];

/** Short display label keyed by type — used by the catalog filter and settings. */
export const EXAM_TYPE_LABELS: Record<ExamType, string> = Object.fromEntries(
  EXAM_TYPES.map(t => [t.value, t.label]),
) as Record<ExamType, string>;

export function isExamType(value: unknown): value is ExamType {
  return typeof value === 'string' && (EXAM_TYPE_VALUES as readonly string[]).includes(value);
}

/**
 * Exam types the public site does not offer right now.
 *
 * Test Centre currently focuses on language exams (IELTS, TOEFL, General
 * English) and global tests (SAT). GRE is paused too. Papers of these types stay in the
 * database and in the admin panel, but every public surface hides them:
 * catalog, home page, footer, sitemap, llms.txt, type hubs and paper pages.
 * Students can no longer start them, except a paper they bought before.
 *
 * Remove a type from this list to bring it back; its editorial copy in
 * `exam-content.ts` is kept.
 */
export const HIDDEN_EXAM_TYPES: readonly ExamType[] = ['dim', 'masters', 'driving', 'gre'];

/**
 * Placement test types. Public (anyone signed in can sit one) but never listed
 * in the practice catalog, the home page programmes or the type hubs: they
 * have their own section at /level-test.
 */
export const PLACEMENT_EXAM_TYPES: readonly ExamType[] = ['placement_english'];

export function isPlacementExamType(type: string): boolean {
  return (PLACEMENT_EXAM_TYPES as readonly string[]).includes(type);
}

/** True when the public site offers this type. */
export function isPublicExamType(type: string): boolean {
  return !(HIDDEN_EXAM_TYPES as readonly string[]).includes(type);
}

/** `EXAM_TYPE_VALUES` minus the hidden types. */
export const PUBLIC_EXAM_TYPE_VALUES = EXAM_TYPE_VALUES.filter(isPublicExamType);

/**
 * Display label for an exam type coming from the database (typed as `string`).
 * Falls back to an upper-cased form so a type added to the schema but not yet
 * to this file still renders something sensible instead of blank.
 */
export function examTypeLabel(type: string): string {
  return (EXAM_TYPE_LABELS as Record<string, string>)[type] ?? type.toUpperCase();
}

/**
 * Which edition of a paper this is.
 *
 * Only read for IELTS today, where it is not cosmetic: Academic and General
 * Training Reading convert a raw score to a band on DIFFERENT tables, and GT
 * requires notably more correct answers for the same band. Grading every IELTS
 * paper on the Academic table over-reported the band for every General Training
 * candidate — on a product whose entire value is that the number is authentic.
 *
 * Defaults to 'academic', which is the correct reading for every other exam
 * type too: they have a single edition, so the field is simply never consulted.
 */
export const EXAM_VARIANTS = [
  { value: 'academic', label: 'Academic' },
  { value: 'general',  label: 'General Training' },
] as const;

export type ExamVariant = typeof EXAM_VARIANTS[number]['value'];

export const EXAM_VARIANT_VALUES = EXAM_VARIANTS.map(v => v.value) as readonly ExamVariant[];

export function isExamVariant(value: unknown): value is ExamVariant {
  return typeof value === 'string' && (EXAM_VARIANT_VALUES as readonly string[]).includes(value);
}

/** The variant selector only changes grading for IELTS. */
export function variantAffectsScoring(examType: string): boolean {
  return examType === 'ielts';
}

export const MODULE_TYPES = [
  { value: 'rw',           label: 'Reading & Writing (SAT)' },
  { value: 'reading',      label: 'Reading' },
  { value: 'writing',      label: 'Writing' },
  { value: 'listening',    label: 'Listening' },
  { value: 'speaking',     label: 'Speaking' },
  { value: 'grammar',      label: 'Grammar / Qrammatika' },
  { value: 'math',         label: 'Math / Riyaziyyat' },
  { value: 'verbal',       label: 'Verbal Reasoning' },
  { value: 'quantitative', label: 'Quantitative Reasoning' },
  { value: 'analytical',   label: 'Analytical Writing' },
  { value: 'general',      label: 'Ümumi / General' },
] as const;

export type ModuleType = typeof MODULE_TYPES[number]['value'];

/**
 * How a module presents its questions.
 *   'single' — one question per screen (TOEFL listening, SAT, and the default).
 *   'block'  — questions sharing a `blockId` render together on one screen.
 *
 * Lives here rather than on the Mongoose model because the admin form and the
 * JSON importer both need it on the client, and this file is the one that
 * carries no server imports.
 */
export const MODULE_LAYOUTS = ['single', 'block'] as const;
export type ModuleLayout = typeof MODULE_LAYOUTS[number];
