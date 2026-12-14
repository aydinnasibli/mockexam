'use client';

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX, logoWidth } from "@/lib/shared/brand";

const BASE_LINKS = [
  { href: "/exams",   label: "Sınaqlar" },
  { href: "/level-test", label: "Səviyyə testi" },
  { href: "/about",   label: "Haqqımızda" },
  { href: "/contact", label: "Əlaqə" },
];

const BLOG_LINK = { href: "/blog", label: "Bloq" };

/** The brand mark, inline so it takes the bar's ink colour. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} width={logoWidth(22)} height={22} fill="currentColor" aria-hidden className={className}>
      <path fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

/**
 * The light bar, 64px, sticky at the top of every public page: bone
 * background, ink text, the active link in an ink pill.
 *
 * Sticky rather than fixed: it keeps its place in the flow, so no page needs
 * a top offset. The hairline at the bottom separates it from the page.
 * `data-site-header` lets globals.css set the anchor scroll padding and the
 * progress bar colour only on pages that carry this bar.
 */
/**
 * `showBlog` is decided on the server (see `app/(public)/layout.tsx`): whether
 * a post may be shown depends on `VERCEL_ENV`, which the browser never sees, so
 * reading it here would show the link in production to a blog of drafts.
 */
export default function Navbar({ showBlog = false }: { showBlog?: boolean }) {
  const navLinks = showBlog ? [...BASE_LINKS.slice(0, 2), BLOG_LINK, ...BASE_LINKS.slice(2)] : BASE_LINKS;
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const close = () => setMobileOpen(false);

  // While the phone menu is open: the page underneath must not scroll, Esc
  // closes it, and widening past `md` (where it is hidden) closes it too, so
  // the scroll lock never outlives the menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => { if (wide.matches) setMobileOpen(false); };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header data-site-header className="sticky top-0 z-50 w-full border-b border-rule bg-bg text-ink">
      <nav aria-label="Əsas menyu" className="shell flex h-16 items-center gap-12">

        {/* ── Logo ── py-3 gives the 20px lockup a 44px target; the bar's
            fixed height means the padding moves nothing. */}
        <Link href="/" onClick={close} className="-my-3 flex shrink-0 items-center gap-2 py-3">
          <LogoMark className="shrink-0" />
          <span className="font-display text-xl leading-none font-medium tracking-tight">
            Test<span className="font-light text-ink/65">centre</span>
          </span>
          <span className="sr-only">, ana səhifə</span>
        </Link>

        {/* ── Links (desktop). `nav-link` (globals.css) animates the underline.
            `role="list"` restores the semantics Safari drops from a list whose
            style preflight has stripped. */}
        <ul role="list" className="hidden items-center gap-7 lg:flex">
          {navLinks.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="nav-link flex min-h-11 items-center text-base font-semibold text-ink"
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* ── Right: auth (desktop) + phone menu button ── */}
        <div className="ml-auto flex items-center">
          {/* Signed-out buttons are the default, so the prerendered page and
              first paint carry them (as the home hero's do); a signed-in
              visitor gets the dashboard link once Clerk resolves. */}
          <div className="hidden items-center justify-end gap-2 lg:flex">
            {!isLoaded || !isSignedIn ? (
              <>
                <SignInButton mode="modal">
                  <button className="nav-link mr-3 min-h-11 cursor-pointer text-base font-semibold text-ink">
                    Daxil ol
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-btn bg-ink px-6 text-[15px] font-semibold text-bg transition-colors duration-150 hover:bg-primary">
                    Qeydiyyat <span aria-hidden>→</span>
                  </button>
                </SignUpButton>
              </>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-11 items-center gap-1 rounded-btn bg-ink px-6 text-[15px] font-semibold text-bg transition-colors duration-150 hover:bg-primary"
                >
                  Kabinet <span aria-hidden>→</span>
                </Link>
                <div className="ml-2 h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-ink/15">
                  {user?.imageUrl
                    ? <Image src={user.imageUrl} alt="" width={32} height={32} className="h-full w-full object-cover" />
                    : <div className="flex h-full w-full items-center justify-center bg-ink text-xs font-bold text-bg">
                        {user?.firstName?.[0] ?? "?"}
                      </div>
                  }
                </div>
              </>
            )}
          </div>

          <button
            className="-mr-2.5 flex size-11 items-center justify-center text-ink lg:hidden"
            onClick={() => setMobileOpen(o => !o)}
            aria-label={mobileOpen ? "Menyu bağla" : "Menyu aç"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* ── Phone menu: the rest of the screen, bone, with large links ── */}
      {mobileOpen && (
          <div
            id="mobile-menu"
            className="enter fixed inset-x-0 top-16 bottom-0 flex flex-col overflow-y-auto bg-bg [--rise:-8px] [animation-duration:200ms] lg:hidden"
          >
            <ul role="list" className="shell pt-6">
              {navLinks.map(({ href, label }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={`block py-2 text-[2.125rem] leading-tight font-medium tracking-[-0.03em] transition-colors ${
                        active ? "text-ink" : "text-ink/55 hover:text-ink"
                      }`}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Same `isLoaded` gate as the desktop group, so a signed-in user
                never sees the sign-up buttons flash. */}
            <div className="shell mt-auto pt-10 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {!isLoaded ? (
                <div className="h-26" aria-hidden />
              ) : !isSignedIn ? (
                <div className="flex flex-col gap-1">
                  <SignUpButton mode="modal">
                    <button
                      onClick={close}
                      className="min-h-13 w-full cursor-pointer rounded-btn bg-ink text-base font-medium text-bg"
                    >
                      Pulsuz qeydiyyat
                    </button>
                  </SignUpButton>
                  <SignInButton mode="modal">
                    <button
                      onClick={close}
                      className="min-h-12 w-full cursor-pointer text-note text-ink/70"
                    >
                      Hesabınız var? <span className="text-ink underline underline-offset-4">Daxil olun</span>
                    </button>
                  </SignInButton>
                </div>
              ) : (
                <Link
                  href="/dashboard"
                  onClick={close}
                  className="flex min-h-13 w-full items-center justify-center rounded-btn bg-ink text-base font-medium text-bg"
                >
                  Kabinetim →
                </Link>
              )}
            </div>
          </div>
        )}
    </header>
  );
}
