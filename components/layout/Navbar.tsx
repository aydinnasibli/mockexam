'use client';

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const navLinks = [
  { href: "/exams",   label: "Sınaqlar" },
  { href: "/about",   label: "Haqqımızda" },
  { href: "/contact", label: "Əlaqə" },
];

/** The /logo.svg chevrons, inline so they take the bar's bone colour. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 180" width={22} height={20} fill="currentColor" aria-hidden className={className}>
      <polygon points="100,105 15,30 40,30 100,82 160,30 185,30" />
      <polygon points="100,150 15,75 40,75 100,127 160,75 185,75" />
    </svg>
  );
}

/**
 * The ink bar, 64px, sticky at the top of every public page.
 *
 * Sticky rather than fixed: it keeps its place in the flow, so no page needs
 * a top offset, and an ink masthead directly under it reads as one block with
 * it (the hairline at the bottom keeps the two apart).
 * `data-site-header` lets globals.css set the anchor scroll padding and the
 * progress bar colour only on pages that carry this bar.
 */
export default function Navbar() {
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
    const wide = window.matchMedia("(min-width: 48rem)");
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
    <header data-site-header className="sticky top-0 z-50 w-full border-b border-white/12 bg-ink text-bg">
      <nav aria-label="Əsas menyu" className="shell flex h-16 items-center gap-10">

        {/* ── Logo ── py-3 gives the 20px lockup a 44px target; the bar's
            fixed height means the padding moves nothing. */}
        <Link href="/" onClick={close} className="-my-3 flex shrink-0 items-center gap-2.25 py-3">
          <LogoMark className="shrink-0" />
          <span className="text-title leading-none font-medium tracking-tight">
            Test<span className="font-light text-bg/65">centre</span>
          </span>
          <span className="sr-only">, ana səhifə</span>
        </Link>

        {/* ── Links (desktop). The active one sits in a bone pill.
            `role="list"` restores the semantics Safari drops from a list whose
            style preflight has stripped. */}
        <ul role="list" className="hidden items-center gap-1.5 md:flex">
          {navLinks.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-full px-3.5 text-note font-medium transition-colors duration-150 ${
                    active ? "bg-bg text-ink" : "text-bg/70 hover:bg-white/8 hover:text-bg"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* ── Right: auth (desktop) + phone menu button ── */}
        <div className="ml-auto flex items-center">
          {/* Reserved width = the widest state (signed out), so the right edge
              never moves while Clerk resolves. */}
          <div className="hidden items-center justify-end gap-1.5 md:flex md:min-w-50">
            {!isLoaded ? (
              <div className="h-10 w-50" aria-hidden />
            ) : !isSignedIn ? (
              <>
                <SignInButton mode="modal">
                  <button className="min-h-11 cursor-pointer rounded-full px-3.5 text-note font-medium text-bg/70 transition-colors duration-150 hover:bg-white/8 hover:text-bg">
                    Daxil ol
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="min-h-10 cursor-pointer rounded-full bg-bg px-5 text-note font-medium text-ink transition-colors duration-150 hover:bg-white">
                    Qeydiyyat →
                  </button>
                </SignUpButton>
              </>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  className="flex min-h-10 items-center rounded-full bg-bg px-5 text-note font-medium text-ink transition-colors duration-150 hover:bg-white"
                >
                  Kabinet →
                </Link>
                <div className="ml-2 h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-white/25">
                  {user?.imageUrl
                    ? <Image src={user.imageUrl} alt="" width={32} height={32} className="h-full w-full object-cover" />
                    : <div className="flex h-full w-full items-center justify-center bg-bg text-xs font-bold text-ink">
                        {user?.firstName?.[0] ?? "?"}
                      </div>
                  }
                </div>
              </>
            )}
          </div>

          <button
            className="-mr-2.5 flex size-11 items-center justify-center text-bg md:hidden"
            onClick={() => setMobileOpen(o => !o)}
            aria-label={mobileOpen ? "Menyu bağla" : "Menyu aç"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* ── Phone menu: the rest of the screen, in ink, with large links ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 flex flex-col overflow-y-auto bg-ink md:hidden"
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
                        active ? "text-bg" : "text-bg/55 hover:text-bg"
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
                      className="min-h-13 w-full cursor-pointer rounded-full bg-bg text-base font-medium text-ink"
                    >
                      Pulsuz qeydiyyat
                    </button>
                  </SignUpButton>
                  <SignInButton mode="modal">
                    <button
                      onClick={close}
                      className="min-h-12 w-full cursor-pointer text-note text-bg/70"
                    >
                      Hesabınız var? <span className="text-bg underline underline-offset-4">Daxil olun</span>
                    </button>
                  </SignInButton>
                </div>
              ) : (
                <Link
                  href="/dashboard"
                  onClick={close}
                  className="flex min-h-13 w-full items-center justify-center rounded-full bg-bg text-base font-medium text-ink"
                >
                  Kabinetim →
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
