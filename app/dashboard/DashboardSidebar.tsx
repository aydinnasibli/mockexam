'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { SignOutButton } from '@clerk/nextjs';
import Wordmark from '@/components/layout/Wordmark';
import { BTN_PRIMARY_SM } from '@/components/ui/type-styles';

/** User data resolved server-side in the dashboard layout — avoids client-side pop-in. */
export interface ViewerSummary {
  firstName: string;
  fullName: string;
  email: string;
  imageUrl: string;
}

interface Props {
  viewer: ViewerSummary;
  isOpen?: boolean;
  onClose?: () => void;
}

/*
 * The kabinet's navigation. Rows are 44px tall with the label at the public
 * navbar's weight; the current page sits on the primary wash with a
 * terracotta edge, the same accent the public header underlines with.
 */
export default function DashboardSidebar({ viewer, isOpen = false, onClose }: Props) {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard',           label: 'Panel',       active: pathname === '/dashboard' },
    { href: '/dashboard/analytics', label: 'Nəticələr',   active: pathname === '/dashboard/analytics' || pathname.startsWith('/dashboard/analytics/') },
    { href: '/dashboard/settings',  label: 'Parametrlər', active: pathname === '/dashboard/settings' },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-40 flex h-dvh w-64 flex-col border-r border-rule bg-bg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      <div className="flex h-16 shrink-0 items-center border-b border-rule px-5">
        <Link href="/" onClick={onClose} className="flex min-h-11 items-center" aria-label="Testcentre, ana səhifə">
          <Wordmark />
        </Link>
      </div>

      <nav aria-label="Kabinet" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="m-0 mb-2 px-3 text-[13px] font-semibold text-ink-soft">Kabinet</p>
        <ul role="list" className="m-0 flex flex-col gap-1 p-0">
          {navItems.map(({ href, label, active }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-11 items-center rounded-btn px-3 text-[15px] font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-primary-soft text-primary before:absolute before:inset-y-2 before:left-0 before:w-0.75 before:rounded-full before:bg-accent'
                    : 'text-ink hover:bg-surface-2'
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-2 border-t border-rule p-4">
        <Link href="/exams" onClick={onClose} className={`${BTN_PRIMARY_SM} w-full`}>
          Sınaqlara baxın
        </Link>
        <SignOutButton>
          <button className="min-h-11 w-full cursor-pointer rounded-btn text-[15px] font-semibold text-ink-soft transition-colors duration-150 hover:bg-surface-2 hover:text-ink">
            Çıxış
          </button>
        </SignOutButton>
      </div>

      <div className="flex items-center gap-3 border-t border-rule px-5 py-4">
        {viewer.imageUrl ? (
          <Image
            src={viewer.imageUrl}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-rule"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary">
            <span className="text-sm font-bold text-on-primary">{viewer.firstName[0]}</span>
          </div>
        )}
        <div className="min-w-0">
          <p className="m-0 truncate text-[15px] leading-tight font-semibold text-ink">{viewer.fullName}</p>
          <p className="m-0 truncate text-[13px] text-ink-soft">{viewer.email}</p>
        </div>
      </div>
    </aside>
  );
}
