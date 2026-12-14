'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { X } from 'lucide-react';
import SignInPanel from './SignInPanel';
import SignUpPanel from './SignUpPanel';
import { safeRedirect } from './shared';

/*
 * Testcentre's own sign-in / sign-up, as a modal over whatever page is open.
 * No Clerk screen is used anywhere: buttons call `openSignIn()` /
 * `openSignUp()`, and server redirects (an unauthenticated visit to
 * /dashboard) land on /sign-in, which sends the visitor to the home page with
 * `?auth=sign-in&redirect_url=…`; the provider reads that and opens itself.
 *
 * A native <dialog> opened with showModal(): focus is trapped and returned,
 * Esc closes it, and the page behind is inert, with nothing to reimplement.
 */
type Mode = 'sign-in' | 'sign-up';

interface AuthModalApi {
  openSignIn: (opts?: { redirectTo?: string }) => void;
  openSignUp: (opts?: { redirectTo?: string }) => void;
}

const AuthModalContext = createContext<AuthModalApi | null>(null);

export function useAuthModal(): AuthModalApi {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error('useAuthModal must be used inside <AuthModalProvider>');
  return ctx;
}

/*
 * The query string as it was when the page LOADED, read once on the client.
 * The `?auth=` handshake only ever arrives on a full page load (the /sign-in
 * redirect), so the first value is the only one that matters, and capturing
 * it means cleaning the URL afterwards cannot close the modal again.
 */
let loadSearch: string | null = null;
const noSubscribe = () => () => {};
function readLoadSearch(): string {
  if (loadSearch === null) loadSearch = window.location.search;
  return loadSearch;
}

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState<{ mode: Mode; redirectTo: string } | null>(null);
  const [urlDismissed, setUrlDismissed] = useState(false);
  // The mode that was open while the dialog plays its fade-out, so the card
  // keeps its content until the exit transition ends.
  const [closing, setClosing] = useState<{ mode: Mode; redirectTo: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  /*
   * Read through useSyncExternalStore, not useSearchParams(): this provider
   * wraps every page from the root layout, and useSearchParams there would
   * opt the whole site out of static prerendering. The server snapshot is
   * empty, so server HTML and hydration agree.
   */
  const search = useSyncExternalStore(noSubscribe, readLoadSearch, () => '');
  const params = new URLSearchParams(search);
  const urlAuth = params.get('auth');
  const urlMode: Mode | null = urlAuth === 'sign-in' || urlAuth === 'sign-up' ? urlAuth : null;
  const urlTarget = params.get('redirect_url');

  // What is on screen: an explicit open wins; otherwise the URL handshake,
  // until it is dismissed, and never for someone already signed in.
  const active = opened
    ?? (urlMode && !urlDismissed && isSignedIn === false
      ? { mode: urlMode, redirectTo: safeRedirect(urlTarget) }
      : null);
  const mode = active?.mode ?? null;
  const shown = active ?? closing;
  const redirectTo = shown?.redirectTo ?? '/dashboard';

  const open = useCallback((next: Mode, target?: string) => {
    setClosing(null);
    setOpened({ mode: next, redirectTo: safeRedirect(target) });
  }, []);

  function close() {
    // Also runs from the dialog's own close event, after `active` is gone:
    // keep what the first call saved.
    if (active) setClosing(active);
    setOpened(null);
    setUrlDismissed(true);
  }

  // Clean the handshake out of the address bar; a signed-in visitor who
  // arrived through it goes straight on to where they were headed.
  useEffect(() => {
    if (!urlMode || isSignedIn === undefined) return;
    const rest = new URLSearchParams(window.location.search);
    rest.delete('auth');
    rest.delete('redirect_url');
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
    if (isSignedIn) router.push(safeRedirect(urlTarget));
  }, [urlMode, urlTarget, isSignedIn, pathname, router]);

  // Mirror `mode` onto the dialog element.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mode && !dialog.open) dialog.showModal();
    if (!mode && dialog.open) dialog.close();
  }, [mode]);

  const api: AuthModalApi = {
    openSignIn: (opts) => open('sign-in', opts?.redirectTo),
    openSignUp: (opts) => open('sign-up', opts?.redirectTo),
  };

  return (
    <AuthModalContext.Provider value={api}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="auth-modal-title"
        onClose={close}
        // The exit fade has finished: drop the content it was showing.
        onTransitionEnd={(e) => { if (e.target === e.currentTarget && !e.currentTarget.open) setClosing(null); }}
        // A click on the backdrop lands on the <dialog> itself, never on its card.
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-rule bg-surface p-0 text-left shadow-lg modal"
      >
        {shown && (
          <div className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-y-auto p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 id="auth-modal-title" className="m-0 text-2xl leading-tight font-bold text-ink">
                  {shown.mode === 'sign-in' ? 'Daxil olun' : 'Qeydiyyatdan keçin'}
                </h2>
                <p className="m-0 text-[15px] text-ink-soft">
                  {shown.mode === 'sign-in' ? 'Testcentre hesabınıza daxil olun.' : 'Pulsuz hesab yaradın, bütün sınaqlar açılsın.'}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Bağla"
                className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-btn text-ink-mute transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            {/* Keyed so switching modes starts the other flow fresh. */}
            {shown.mode === 'sign-in' ? (
              <SignInPanel key="in" redirectTo={redirectTo} onSwitchToSignUp={() => setOpened({ mode: 'sign-up', redirectTo })} onDone={close} />
            ) : (
              <SignUpPanel key="up" redirectTo={redirectTo} onSwitchToSignIn={() => setOpened({ mode: 'sign-in', redirectTo })} onDone={close} />
            )}
          </div>
        )}
      </dialog>
    </AuthModalContext.Provider>
  );
}
