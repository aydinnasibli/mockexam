'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { and, count, eq, gte, ne } from 'drizzle-orm';
import { db } from '@/lib/infra/db';
import {
  exams as examsTable,
  questions as questionsTable,
  examResults as examResultsTable,
  purchases as purchasesTable,
} from '@/lib/db/schema';
import { requireAdminAction } from '@/lib/infra/admin';
import { isExamType, isExamVariant, type ExamType, type ExamVariant } from '@/lib/domain/exam-types';
import { validateModules, computeExamTotals, type ParsedModule } from '@/lib/domain/exam-modules';
import { captureException } from '@/lib/infra/observability';
import { syncExamTotals, revalidateExam } from '@/lib/db/exam-totals';

// ─── Seed data ────────────────────────────────────────────────────────────────

type SeedExam = { id: string; title: string; type: ExamType; variant?: ExamVariant; description: string; tag: string; price: number; features: string[] };

const SEED_EXAMS: SeedExam[] = [
  { id: 'sat-mock-1', title: 'Digital SAT Full Mock #1', type: 'sat', tag: 'SAT', price: 12, description: 'College Board-un rəqəmsal SAT formatına uyğun tam sınaq. Reading & Writing və Math bölmələri modul-modul, ayrıca vaxtla verilir.', features: ['Modul üzrə ayrıca vaxt', 'Fasilə ekranı', 'Kalkulyator və düstur vərəqi', 'Hər suala izahat', 'Təxmini bal hesablaması'] },
  { id: 'sat-mock-2', title: 'Digital SAT Full Mock #2', type: 'sat', tag: 'SAT', price: 12, description: '1500+ bal hədəfi olan tələbələr üçün seçilmiş çətin suallardan ibarət ikinci tam SAT sınağı.', features: ['Yüksək çətinlik suallar', 'Riyaziyyat focus bölməsi', 'Detallı nəticə analizi', 'Təxmini bal hesablaması'] },
  { id: 'sat-mock-3', title: 'Digital SAT Full Mock #3', type: 'sat', tag: 'SAT', price: 12, description: 'SAT hazırlığı üçün üçüncü tam sınaq paketi. Bütün mövzu sahələri bərabər əhatə olunub.', features: ['Balanslaşdırılmış sual paylanması', 'Reading mövzu analizi', 'Vaxt idarəetmə tövsiyələri', 'Təxmini bal hesablaması'] },
  { id: 'ielts-academic-1', title: 'IELTS Academic Mock #1', type: 'ielts', tag: 'IELTS', price: 15, description: 'Kompüter əsaslı IELTS mühitini simulyasiya edən sınaq. Listening, Reading və Writing bölmələri daxildir — Speaking bölməsi yoxdur.', features: ['Band score hesablaması', 'Hissə-hissə Listening ekranı', 'Academic Writing qiymətləndirilməsi', 'Mövzu üzrə zəiflik analizi'] },
  // General Training grades Reading on its own, stricter band table.
  { id: 'ielts-general-1', title: 'IELTS General Training Mock #1', type: 'ielts', variant: 'general', tag: 'IELTS', price: 15, description: 'İmmiqrasiya və peşəkar qeydiyyat üçün IELTS General Training sınağı — Speaking bölməsi yoxdur.', features: ['General Training formatı', 'Letter writing tapşırığı', 'Gündəlik həyat reading mətnləri', 'Band score hesablaması'] },
  { id: 'toefl-ibt-1', title: 'TOEFL iBT Full Mock #1', type: 'toefl', tag: 'TOEFL', price: 18, description: 'ETS-in TOEFL iBT formatına uyğun hazırlanmış sınaq. Reading, Listening və Writing bölmələri daxildir — Speaking bölməsi yoxdur.', features: ['3 bölmə simulyasiyası', 'Integrated Writing tapşırığı', 'Bölmə üzrə ayrıca vaxt', 'AI yazı qiymətləndirməsi'] },
  { id: 'toefl-ibt-2', title: 'TOEFL iBT Full Mock #2', type: 'toefl', tag: 'TOEFL', price: 18, description: 'Akademik mühiti hədəfləyən konkret universitet tələblərinə hazır tam TOEFL iBT sınağı ikinci səviyyə.', features: ['Çətin akademik mətnlər', '3 Listening lecture', 'Independent Writing prompts', 'AI yazı qiymətləndirməsi'] },
];

// ─── Auth guard ───────────────────────────────────────────────────────────────

async function requireAdmin() {
  await requireAdminAction('exams');
}

// ─── Validation helpers ───────────────────────────────────────────────────────

const EXAM_ID_RE = /^[a-z0-9-]{1,64}$/;

function validateExamId(raw: string): string | { error: string } {
  if (!EXAM_ID_RE.test(raw))
    return { error: 'ID yalnız kiçik hərf, rəqəm və tire (-) içərə bilər (maks. 64 simvol).' };
  return raw;
}

// ─── Base field parsing ───────────────────────────────────────────────────────

function parseBaseFields(formData: FormData) {
  return {
    title:       (formData.get('title') as string)?.trim(),
    type:        formData.get('type') as string,
    variant:     (formData.get('variant') as string) || 'academic',
    description: (formData.get('description') as string)?.trim(),
    tag:         (formData.get('tag') as string)?.trim(),
    // No price field while payments are off (the form omits it): every paper
    // is free, so a missing price is 0, not an error.
    price:       formData.get('price') == null || formData.get('price') === '' ? 0 : parseFloat(formData.get('price') as string),
    features:    (formData.getAll('features') as string[]).filter(f => f.trim()).slice(0, 20),
    isActive:    formData.get('isActive') === 'true',
    modulesJson: formData.get('modulesJson') as string,
  };
}

type BaseFields = ReturnType<typeof parseBaseFields>;
/** Same shape, but `type` has been narrowed to a real ExamType. */
type ValidBaseFields = Omit<BaseFields, 'type' | 'variant'> & { type: ExamType; variant: ExamVariant };

/**
 * Validates the base fields and narrows `type` to `ExamType` so it can be
 * written straight to the schema (Mongoose types the enum field as the union).
 */
function validateBaseFields(f: BaseFields): { error: string } | { fields: ValidBaseFields } {
  if (!f.title || !f.type || !f.description || !f.tag)
    return { error: 'Bütün tələb olunan sahələri doldurun.' };
  if (!isExamType(f.type))
    return { error: 'Yanlış imtahan növü.' };
  // Only consulted for IELTS, but validated for every type so a bad value can
  // never reach the CHECK constraint as a raw database error.
  if (!isExamVariant(f.variant))
    return { error: 'Yanlış imtahan variantı.' };
  if (isNaN(f.price) || f.price < 0 || f.price > 10_000)
    return { error: 'Qiymət 0 ilə 10 000 arasında olmalıdır.' };
  return { fields: { ...f, type: f.type, variant: f.variant } };
}

// ─── Exam Actions ─────────────────────────────────────────────────────────────

export type ActionResult = { error?: string };

export async function createExam(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();

  const rawExamId = (formData.get('examId') as string)?.trim() ?? '';
  const examIdResult = validateExamId(rawExamId);
  if (typeof examIdResult === 'object') return examIdResult;

  const baseResult = validateBaseFields(parseBaseFields(formData));
  if ('error' in baseResult) return baseResult;
  const fields = baseResult.fields;

  let modules: ParsedModule[];
  try {
    const parsed = JSON.parse(fields.modulesJson || '[]');
    const result = validateModules(parsed);
    if ('error' in result) return result;
    modules = result;
  } catch (err) {
    void captureException(err, { tags: { action: 'createExam', step: 'moduleParse' } });
    return { error: 'Modul məlumatları yanlışdır.' };
  }

  const { totalQuestions, durationMinutes } = computeExamTotals(modules);

  try {
    /*
     * Refuse an id that still has questions behind it.
     *
     * This guard is now largely historical: questions carry a real foreign key
     * to `exams`, and deleting an exam cascades its bank, so a deleted paper can
     * no longer leave one behind. It stays because it produces an explanatory
     * message for the admin rather than a raw constraint violation, and because
     * rows can still arrive by other routes (a restore, a manual insert).
     */
    const [{ n: stranded }] = await db
      .select({ n: count() })
      .from(questionsTable)
      .where(eq(questionsTable.examId, rawExamId));
    if (stranded > 0) {
      return {
        error: `Bu ID (${rawExamId}) ilə silinmiş imtahandan qalan ${stranded} sual var. `
             + 'Başqa ID seçin və ya köhnə sualları təmizləyin.',
      };
    }

    await db.insert(examsTable).values({
      id:              rawExamId,
      title:           fields.title,
      type:            fields.type,
      variant:         fields.variant,
      description:     fields.description,
      tag:             fields.tag,
      price:           String(fields.price),
      features:        fields.features,
      modules,
      totalQuestions,
      durationMinutes,
      isActive:        fields.isActive,
    });
  } catch (err: unknown) {
    // 23505 = unique_violation. This was `11000`, Mongo's duplicate-key code,
    // which no Postgres driver ever raises — so the helpful message became
    // unreachable and a duplicate id surfaced as "Server xətası baş verdi".
    if ((err as { code?: string }).code === '23505')
      return { error: 'Bu ID ilə imtahan artıq mövcuddur.' };
    void captureException(err, { tags: { action: 'createExam' } });
    return { error: 'Server xətası baş verdi.' };
  }

  revalidateExam({ id: rawExamId, type: fields.type });
  redirect('/admin/exams');
}

export async function updateExam(examId: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();

  const baseResult = validateBaseFields(parseBaseFields(formData));
  if ('error' in baseResult) return baseResult;
  const fields = baseResult.fields;

  let modules: ParsedModule[];
  try {
    const parsed = JSON.parse(fields.modulesJson || '[]');
    const result = validateModules(parsed);
    if ('error' in result) return result;
    modules = result;
  } catch (err) {
    void captureException(err, { tags: { action: 'updateExam', step: 'moduleParse' } });
    return { error: 'Modul məlumatları yanlışdır.' };
  }

  const { totalQuestions, durationMinutes } = computeExamTotals(modules);

  // Set inside the try, read after it — `revalidateExam` runs outside, because
  // the `redirect` that follows it throws a signal a catch block would swallow.
  let previousType: string | undefined;

  try {
    /*
     * Refuse an edit that would strand questions.
     *
     * The module array is replaced wholesale, but questions reference their
     * module by INDEX and are not touched — so removing a module silently
     * orphaned its entire bank. Those questions are unreachable and unscheduled
     * yet still counted in the paper's numbering, so a candidate was shown a
     * total they could not get to. Blocking the edit keeps the decision with
     * the admin, who can move or delete the questions deliberately; doing it
     * for them would mean destroying authored work on a form submit.
     */
    /*
     * The type BEFORE the edit, read alongside the guard rather than after it.
     *
     * An edit is allowed to move a paper to another type, and that retires a
     * URL: `/exams/<old type>/<id>` starts serving a 308. The old type is only
     * knowable here — one statement later the column holds the new value and
     * `RETURNING` hands back the row as it now is, not as it was.
     *
     * Independent of the stranded-questions count, so the two are awaited
     * together rather than one behind the other.
     */
    const [[{ n: stranded }], [current]] = await Promise.all([
      db
        .select({ n: count() })
        .from(questionsTable)
        .where(and(
          eq(questionsTable.examId, examId),
          gte(questionsTable.moduleIndex, modules.length),
        )),
      db
        .select({ type: examsTable.type })
        .from(examsTable)
        .where(eq(examsTable.id, examId))
        .limit(1),
    ]);
    previousType = current?.type;

    if (stranded > 0) {
      return {
        error: `Bu dəyişiklik ${stranded} sualı modulsuz qoyardı. `
             + `Əvvəlcə həmin sualları silin və ya başqa modula köçürün, sonra modul sayını azaldın.`,
      };
    }

    const [exam] = await db
      .update(examsTable)
      .set({
        title: fields.title, type: fields.type, variant: fields.variant,
        description: fields.description,
        tag: fields.tag, price: String(fields.price), features: fields.features,
        modules, totalQuestions, durationMinutes, isActive: fields.isActive,
        updatedAt: new Date(),
      })
      .where(eq(examsTable.id, examId))
      .returning({ id: examsTable.id });
    if (!exam) return { error: 'İmtahan tapılmadı.' };
    // Editing the module list changes the schedule, and with it the duration a
    // candidate will actually sit. Re-derive from the real bank.
    await syncExamTotals(examId);
  } catch (err) {
    void captureException(err, { tags: { action: 'updateExam' } });
    return { error: 'Server xətası baş verdi.' };
  }

  /*
   * `fields.type` is what the UPDATE above just wrote, so it names the paper's
   * URL as it exists from this moment on.
   *
   * When the edit MOVED the paper, the URL it moved away from is submitted too.
   * That old URL now answers 308 rather than 200, which is a change in its own
   * right — and the only announcement of it search engines will get, since
   * nothing links there any more.
   */
  const paper = { id: examId, type: fields.type };
  revalidateExam(
    // Inline rather than via a boolean flag: the comparison is what narrows
    // `previousType` from `string | undefined` to a usable `string`.
    previousType !== undefined && previousType !== fields.type
      ? [paper, { id: examId, type: previousType }]
      : paper,
  );
  redirect('/admin/exams');
}

export async function toggleExamActive(examId: string, newActive: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    // `returning` rather than a follow-up read: deactivating is precisely when
    // a lookup would come back empty, and the paper's URL is what IndexNow has
    // to be told about. The write itself is the last moment the type is free.
    const [exam] = await db
      .update(examsTable)
      .set({ isActive: newActive, updatedAt: new Date() })
      .where(eq(examsTable.id, examId))
      .returning({ id: examsTable.id, type: examsTable.type });
    /*
     * The same not-found contract `updateExam` and `deleteExam` already keep,
     * which the `returning` above is what finally makes checkable here.
     *
     * Toggling a paper another tab had already deleted used to update zero rows
     * and report "Deaktiv edildi" — the admin list refreshes from the server, so
     * the row then vanished under a success toast saying it had been changed.
     */
    if (!exam) return { error: 'İmtahan tapılmadı.' };

    revalidateExam(exam);
    return {};
  } catch (err) {
    void captureException(err, { tags: { action: 'toggleExamActive' } });
    return { error: 'Server xətası baş verdi.' };
  }
}

/**
 * Delete an exam and everything that only exists to serve it.
 *
 * Two things were wrong before. The exam document was removed on its own, so
 * its entire question bank was orphaned in the collection forever — and because
 * questions are keyed by the string `examId`, recreating an exam under the same
 * id silently adopted the old bank, mixing a deleted paper's questions into a
 * new one. In-progress sessions were left behind the same way.
 *
 * Deletion is also refused once an attempt has been recorded, or once anyone
 * has paid. The review page reads the live question bank to show a candidate
 * what they got wrong, so removing it would break the results of people who
 * already sat — and paid for — the paper; and a purchase with no attempt yet is
 * someone still waiting to sit it. Deactivating takes it off sale without
 * destroying their history or their entitlement, which is what an admin
 * reaching for delete almost always means.
 */
export async function deleteExam(examId: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    // The ON DELETE RESTRICT foreign key would refuse this anyway; the count is
    // here to say WHY, in a sentence an admin can act on.
    const [{ n: attempts }] = await db
      .select({ n: count() })
      .from(examResultsTable)
      .where(eq(examResultsTable.examId, examId));
    if (attempts > 0) {
      return {
        error: `Bu imtahan ${attempts} dəfə verilib — silmək tələbələrin nəticələrini sıradan çıxarardı. `
             + 'Bunun əvəzinə deaktiv edin.',
      };
    }

    /*
     * Refused once anyone has paid, for the same reason as attempts above.
     *
     * A purchase with no attempt behind it is someone who bought the paper and
     * has not sat it yet — the person with the strongest claim on it still
     * existing. Deleting the exam and leaving the row behind orphans their
     * entitlement, and because questions and purchases are keyed by the STRING
     * examId, recreating an exam under the same id would silently hand them
     * access to a different paper.
     *
     * The row is not deleted instead: it is a payment record, and destroying
     * one to make an admin form submit work is the wrong trade. Deactivating
     * takes the exam off sale while the purchase — and any refund claim against
     * it — stays intact, which is what an admin reaching for delete here
     * actually wants.
     */
    // Also enforced by ON DELETE RESTRICT on `purchases.exam_id`; the count is
    // here so the admin gets a reason rather than a constraint violation.
    const [{ n: purchases }] = await db
      .select({ n: count() })
      .from(purchasesTable)
      .where(and(eq(purchasesTable.examId, examId), ne(purchasesTable.status, 'REFUNDED')));
    if (purchases > 0) {
      return {
        error: `Bu imtahanı ${purchases} istifadəçi alıb — silmək onların girişini və ödəniş qeydini sıradan çıxarardı. `
             + 'Bunun əvəzinə deaktiv edin.',
      };
    }

    /*
     * The bank, any in-flight sessions and any audio claims go with it — and not
     * because this function remembers to delete them. `questions.exam_id`,
     * `exam_sessions.exam_id` and `played_audio.exam_id` are all foreign keys
     * declared ON DELETE CASCADE, so Postgres removes them as part of this one
     * statement. (An explicit session delete used to follow, left over from the
     * migration's phased cutover; it had become a no-op.)
     *
     * `exam_results` and `purchases` are ON DELETE RESTRICT, so the two guards
     * above are no longer the only thing standing between an admin and a
     * candidate's history — the database refuses it too.
     */
    // The type comes back from the DELETE itself. It is the only chance to
    // learn it: a moment later there is no row to read at any privilege level,
    // and `/exams/<type>/<id>` — the URL that just started 404ing, and the one
    // search engines most need submitted — cannot be rebuilt from the id.
    const [exam] = await db
      .delete(examsTable)
      .where(eq(examsTable.id, examId))
      .returning({ id: examsTable.id, type: examsTable.type });
    if (!exam) return { error: 'İmtahan tapılmadı.' };

    revalidateExam(exam);
    return {};
  } catch (err) {
    void captureException(err, { tags: { action: 'deleteExam' } });
    return { error: 'Server xətası baş verdi.' };
  }
}

// ─── Seed Action ──────────────────────────────────────────────────────────────

export type SeedResult = { created: number; skipped: number; error?: string };

/**
 * Per-type module templates reflecting real exam structures.
 * Each seeded exam gets one or two representative modules so totals are correct.
 */
const SAT_MODULES = (): ParsedModule[] => [
  { name: 'Reading & Writing', type: 'rw',        durationMinutes: 64, questions: 54, breakAfterMinutes: 10, isAdaptive: false, layout: 'single', instructions: '' },
  { name: 'Math',              type: 'math',      durationMinutes: 70, questions: 44, breakAfterMinutes: 0,  isAdaptive: false, layout: 'single', instructions: '' },
];
const IELTS_MODULES = (): ParsedModule[] => [
  { name: 'Listening', type: 'listening', durationMinutes: 30, questions: 40, breakAfterMinutes: 0, isAdaptive: false, layout: 'block',  instructions: '' },
  { name: 'Reading',   type: 'reading',   durationMinutes: 60, questions: 40, breakAfterMinutes: 0, isAdaptive: false, layout: 'block',  instructions: '' },
  { name: 'Writing',   type: 'writing',   durationMinutes: 60, questions: 2,  breakAfterMinutes: 0, isAdaptive: false, layout: 'single', instructions: '' },
];
// No Speaking module: it is not offered, and a module whose bank stays empty
// would only advertise a section the player cannot render.
const TOEFL_MODULES = (): ParsedModule[] => [
  { name: 'Reading',   type: 'reading',   durationMinutes: 35, questions: 20, breakAfterMinutes: 0, isAdaptive: false, layout: 'single', instructions: '' },
  { name: 'Listening', type: 'listening', durationMinutes: 36, questions: 28, breakAfterMinutes: 0, isAdaptive: false, layout: 'single', instructions: '' },
  { name: 'Writing',   type: 'writing',   durationMinutes: 29, questions: 2,  breakAfterMinutes: 0, isAdaptive: false, layout: 'single', instructions: '' },
];
function buildModulesForSeed(exam: SeedExam): ParsedModule[] {
  switch (exam.type) {
    case 'sat':   return SAT_MODULES();
    case 'ielts': return IELTS_MODULES();
    case 'toefl': return TOEFL_MODULES();
    default:      return [{ name: 'İmtahan', type: 'general', durationMinutes: 60, questions: 0, breakAfterMinutes: 0, isAdaptive: false, layout: 'single', instructions: '' }];
  }
}

export async function seedExams(_prev: SeedResult): Promise<SeedResult> {
  // Writes the whole seed catalog; heavier than an ordinary console action.
  await requireAdminAction('exams-bulk', 'adminHeavy');
  try {
    let created = 0, skipped = 0;
    for (const exam of SEED_EXAMS) {
      const modules = buildModulesForSeed(exam);
      const { totalQuestions, durationMinutes } = computeExamTotals(modules);
      // The unique primary key decides whether this is a create or a skip, so
      // there is no read-then-write to lose a race on.
      const inserted = await db
        .insert(examsTable)
        .values({
          id: exam.id, title: exam.title, type: exam.type,
          variant: exam.variant ?? 'academic',
          description: exam.description, tag: exam.tag, price: String(exam.price),
          features: exam.features, modules, totalQuestions, durationMinutes, isActive: true,
        })
        .onConflictDoNothing({ target: examsTable.id })
        .returning({ id: examsTable.id });
      if (inserted.length) created++; else skipped++;
    }
    revalidatePath('/admin');
    revalidateExam();
    return { created, skipped };
  } catch (err) {
    void captureException(err, { tags: { action: 'seedExams' } });
    return { created: 0, skipped: 0, error: 'Server xətası baş verdi.' };
  }
}

// ─── Totals backfill ──────────────────────────────────────────────────────────

export type ResyncResult = { updated: number; error?: string };

/**
 * Recompute every exam's advertised totals from its real question bank.
 *
 * `syncExamTotals` now runs on every path that changes a bank or a module list,
 * but exams written before it existed still carry the DECLARED figures — the
 * `questions` number an admin typed per module, and the sum of every module's
 * minutes including ones with nothing behind them. This is the one-off backfill
 * that brings them in line; it is idempotent and safe to run at any time.
 */
export async function resyncExamTotals(
  _prev: ResyncResult,
  _formData: FormData,
): Promise<ResyncResult> {
  try {
    // Recomputes totals for every exam, one syncExamTotals per row.
    await requireAdminAction('exams-bulk', 'adminHeavy');
    const rows = await db.select({ id: examsTable.id }).from(examsTable);
    for (const e of rows) await syncExamTotals(e.id);
    revalidateExam();
    return { updated: rows.length };
  } catch (err) {
    void captureException(err, { tags: { action: 'resyncExamTotals' } });
    return { updated: 0, error: 'Server xətası baş verdi.' };
  }
}
