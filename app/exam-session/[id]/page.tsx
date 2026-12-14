import { notFound } from 'next/navigation';
import { currentCandidate } from '@/lib/infra/candidate';
import { examPath } from '@/lib/domain/exam-content';
import { getExamByIdAdmin } from '@/lib/db/exams';
import { getSessionQuestionMeta } from '@/lib/actions/questions';
import { hasExamAccess } from '@/lib/db/entitlements';
import ExamSessionClient from './ExamSessionClient';

/**
 * Server Actions on this page grade essays with OpenAI (and, on submit, in the
 * background via `after()`), which can take well over the default limit.
 * See `WRITING_CLAIM_TTL_MS` in lib/actions/results.ts.
 */
export const maxDuration = 300;

interface Props {
  params: Promise<{ id: string }>;
}

/** A live exam session is private to one candidate. See `app/dashboard/layout.tsx`. */
const PRIVATE = { robots: { index: false, follow: false } };

export async function generateMetadata({ params }: Props) {
  // `getExamByIdAdmin` reads inactive papers too, and `loading.tsx` means this
  // page streams — so the title is only given for a paper this visitor may sit,
  // or anyone could read the title of a withdrawn paper by guessing its id.
  const { id } = await params;
  const me = await currentCandidate();
  const [exam, hasAccess] = await Promise.all([
    getExamByIdAdmin(id),
    hasExamAccess(me?.id ?? '', id),
  ]);
  if (!exam || !hasAccess) return PRIVATE;
  return { ...PRIVATE, title: `${exam.title} — İmtahan` };
}

export default async function ExamSessionPage({ params }: Props) {
  const { id } = await params;

  /*
   * No sign-in here. Anyone may sit an open paper: a signed-out visitor becomes
   * a guest when they press Start (`beginExamSession`), and an account is asked
   * for only to see the full result. See `lib/infra/candidate.ts`.
   */
  const me = await currentCandidate();
  const [exam, hasAccess] = await Promise.all([
    getExamByIdAdmin(id),
    hasExamAccess(me?.id ?? '', id),
  ]);

  // No access means the paper is not open (inactive and never bought), which
  // to the candidate is "not found".
  if (!exam || !hasAccess) notFound();

  const signedIn = !!me && !me.guest;
  const home = signedIn
    ? { href: '/dashboard', label: 'Panelə qayıt' }
    : { href: examPath(exam), label: 'Geri qayıt' };

  /*
   * Only the paper's SKELETON is serialised into the page: ids, modules, order,
   * block grouping. Passages, stems and options are fetched module by module by
   * the player as each section's clock opens (`getModuleQuestionContent`), so a
   * candidate sitting in Listening cannot read the Reading texts out of the RSC
   * payload — which is exactly what shipping the whole paper here allowed.
   */
  const questionMeta = await getSessionQuestionMeta(id);

  return <ExamSessionClient exam={exam} questionMeta={questionMeta} guest={!signedIn} home={home} />;
}
