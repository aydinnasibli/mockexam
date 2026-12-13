import { redirect } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata = { robots: { index: false, follow: false } };

/**
 * Checkout is retired: every paper is free for signed-in users.
 *
 * The route stays so old links (emails, bookmarks, Epoint's error redirect)
 * land somewhere useful. The exam session page handles sign-in and refuses
 * papers that do not exist or are not open to this user.
 */
export default async function CheckoutPage({ params }: Props) {
  const { id } = await params;
  redirect(`/exam-session/${encodeURIComponent(id)}`);
}
