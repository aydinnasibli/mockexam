'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { toast } from 'sonner';

/*
 * Share links for one article.
 *
 * Plain links to each network's own share URL, opened in a new tab: no SDKs,
 * no third-party scripts, nothing the CSP has to allow. WhatsApp and Telegram
 * come first because that is where links are passed around in Azerbaijan.
 *
 * The native share sheet button appears only where `navigator.share` exists
 * (phones, mostly), and only after mount, so the server HTML and the first
 * client render agree.
 */
const PILL =
  'inline-flex min-h-11 items-center gap-2 rounded-btn border border-rule bg-surface px-4 text-[14px] font-semibold text-ink transition-colors duration-150 hover:border-ink-mute hover:bg-surface-2';

const noSubscribe = () => () => {};

export default function ShareBar({ url, title, label = 'Paylaş' }: { url: string; title: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  // false on the server and during hydration, the real answer after: no mismatch.
  const canNativeShare = useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.share === 'function',
    () => false,
  );

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const networks = [
    { name: 'WhatsApp', on: 'WhatsApp-da', href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
    { name: 'Telegram', on: 'Telegram-da', href: `https://t.me/share/url?url=${u}&text=${t}` },
    { name: 'Facebook', on: 'Facebook-da', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: 'X', on: 'X-də', href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { name: 'LinkedIn', on: 'LinkedIn-də', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link kopyalandı');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Linki kopyalamaq alınmadı');
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      // Dismissing the share sheet rejects; nothing to report.
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-[13px] font-semibold text-ink-soft">{label}</p>
      <ul role="list" className="m-0 flex list-none flex-wrap gap-2 p-0">
        <li>
          <button type="button" onClick={copy} className={PILL} aria-live="polite">
            {copied ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />}
            {copied ? 'Kopyalandı' : 'Linki kopyala'}
          </button>
        </li>
        {canNativeShare && (
          <li>
            <button type="button" onClick={nativeShare} className={PILL}>
              <Share2 size={16} aria-hidden />
              Göndər
            </button>
          </li>
        )}
        {networks.map((n) => (
          <li key={n.name}>
            <a
              href={n.href}
              target="_blank"
              rel="noopener noreferrer"
              className={PILL}
              aria-label={`${n.on} paylaş (yeni pəncərədə açılır)`}
            >
              {n.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
