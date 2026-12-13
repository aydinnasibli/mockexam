'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import DashboardSidebar, { type ViewerSummary } from './DashboardSidebar';
import SkipLink from '@/components/ui/SkipLink';
import Wordmark from '@/components/layout/Wordmark';

interface Props {
  viewer: ViewerSummary;
  children: React.ReactNode;
}

export default function DashboardShell({ viewer, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-bg text-ink">
        <SkipLink />
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="enter fixed inset-0 z-30 bg-ink/35 [--rise:0px] md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <DashboardSidebar viewer={viewer} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-h-dvh flex-col md:ml-64">
          {/* Phone top bar: the public header's height and lockup. */}
          <div className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-rule bg-bg px-3 md:hidden">
            <button
              onClick={() => setSidebarOpen(o => !o)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-btn text-ink transition-colors hover:bg-surface-2"
              aria-label={sidebarOpen ? 'Menyu bağla' : 'Menyu aç'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Link href="/" className="flex min-h-11 items-center" aria-label="Testcentre, ana səhifə">
              <Wordmark />
            </Link>
          </div>

          {/* One landmark for the whole section, as app/admin/layout.tsx does —
              pages render plain content so they can never nest a second <main>. */}
          <main id="content" tabIndex={-1} className="flex flex-1 flex-col">
            {children}
          </main>
        </div>
    </div>
  );
}
