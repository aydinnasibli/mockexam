'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MONO_LABEL } from '@/components/ui/type-styles';

export default function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Kopyalana bilmədi. Ünvanı əl ilə seçin.');
    }
  }

  return (
    <button
      type="button"
      onClick={copyEmail}
      /* mt-2 + py-1.5 reproduces the old 14px gap while lifting the
         hit box from 15px to 27px (WCAG 2.5.8); -mb-1.5 keeps the
         space below unchanged. */
      className={`${MONO_LABEL} mt-2 -mb-1.5 cursor-pointer py-1.5 text-ink-mute transition-colors duration-150 hover:text-ink`}
    >
      {copied ? '✓ Kopyalandı' : 'Ünvanı kopyala'}
    </button>
  );
}
