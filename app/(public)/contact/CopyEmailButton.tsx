'use client';

import { useState } from 'react';
import { toast } from 'sonner';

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
      className="inline-flex min-h-11 cursor-pointer items-center self-start rounded-btn border border-rule px-4 text-[13px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2"
    >
      {copied ? 'Kopyalandı' : 'Ünvanı kopyala'}
    </button>
  );
}
