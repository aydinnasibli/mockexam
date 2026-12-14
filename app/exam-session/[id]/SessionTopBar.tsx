'use client';

import Link from 'next/link';
import { Calculator as CalculatorIcon, Grid3X3, Sigma, Timer } from 'lucide-react';
import { LOGO_PATH, LOGO_VIEWBOX, logoWidth } from '@/lib/shared/brand';

/**
 * The exam player's header: the navy bar the homepage draws in its exam
 * screen. Brand and paper on the left; the navigator, the clock, the Math
 * tools and Bitir on the right; the answered-share line under it.
 *
 * Pure: the player owns every value and handler.
 */
interface Props {
  title: string;
  /** While a clock runs the brand is not a link: one click must not leave a timed sitting. */
  running: boolean;
  /** Navigator toggle; omitted when the paper has no questions. */
  grid?: { open: boolean; label: string; ariaLabel: string; onToggle: () => void };
  timer: { text: string; low: boolean };
  /** Announced once when the clock crosses five minutes. */
  lowAnnouncement: string;
  math?: { calculatorOpen: boolean; onToggleCalculator: () => void; onOpenReference: () => void };
  finish: { label: string; disabled: boolean; onClick: () => void };
  /** Share of questions answered, 0–1; null hides the line. */
  progress: number | null;
  /** Where the brand links when no clock runs. */
  homeHref: string;
}

const ON_NAVY_BTN =
  'flex min-h-11 cursor-pointer items-center gap-1.5 rounded-btn border px-3 text-[13px] font-semibold transition-colors duration-150 md:px-4 md:text-sm';

export default function SessionTopBar({ title, running, grid, timer, lowAnnouncement, math, finish, progress, homeHref }: Props) {
  const brand = (
    <span className="flex shrink-0 items-center gap-2 text-on-primary">
      <svg viewBox={LOGO_VIEWBOX} width={logoWidth(20)} height={20} fill="currentColor" aria-hidden>
        <path fillRule="evenodd" d={LOGO_PATH} />
      </svg>
      <span className="hidden font-display text-lg leading-none font-medium tracking-tight sm:block">
        Test<span className="font-light opacity-75">centre</span>
      </span>
    </span>
  );

  return (
    <header className="fixed top-0 z-50 w-full bg-primary-hover text-on-primary">
      <div className="flex h-14 items-center justify-between gap-3 px-3 md:h-16 md:px-6">
        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          {running ? brand : <Link href={homeHref} aria-label="Geri qayıt">{brand}</Link>}
          <span className="hidden h-6 w-px shrink-0 bg-on-primary/25 sm:block" aria-hidden />
          <div className="flex min-w-0 flex-col">
            <span className="hidden text-[12px] font-semibold text-primary-soft sm:block">İmtahan rejimi</span>
            <span className="max-w-32 truncate text-[15px] leading-tight font-semibold md:max-w-72">{title}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          {grid && (
            <button
              onClick={grid.onToggle}
              aria-expanded={grid.open}
              aria-label={grid.ariaLabel}
              className={`${ON_NAVY_BTN} ${grid.open ? 'border-on-primary bg-on-primary/15' : 'border-on-primary/25 hover:bg-on-primary/10'}`}
            >
              <Grid3X3 size={15} aria-hidden />
              <span className="font-mono tabular-nums">{grid.label}</span>
            </button>
          )}

          {/*
            The countdown updates every second, so it must NOT be a live region;
            it is labelled for on-demand reading, and the low-time warning below
            is what gets announced, once.
          */}
          <div
            role="timer"
            aria-label="Qalan vaxt"
            className={`flex min-h-9 items-center gap-1.5 rounded-sm px-2.5 transition-colors ${
              timer.low ? 'animate-pulse bg-error-soft text-error' : 'bg-surface text-accent-deep'
            }`}
          >
            <Timer size={15} aria-hidden />
            <span className="font-mono text-[15px] font-semibold tabular-nums">{timer.text}</span>
          </div>
          <span role="status" aria-live="assertive" className="sr-only">{lowAnnouncement}</span>

          {math && (
            <>
              <button
                onClick={math.onToggleCalculator}
                aria-label="Kalkulyator"
                aria-pressed={math.calculatorOpen}
                className={`${ON_NAVY_BTN} ${math.calculatorOpen ? 'border-on-primary bg-on-primary/15' : 'border-on-primary/25 hover:bg-on-primary/10'}`}
              >
                <CalculatorIcon size={15} aria-hidden />
                <span className="hidden sm:inline">Kalkulyator</span>
              </button>
              <button
                onClick={math.onOpenReference}
                aria-label="Düstur vərəqi"
                className={`${ON_NAVY_BTN} border-on-primary/25 hover:bg-on-primary/10`}
              >
                <Sigma size={15} aria-hidden />
                <span className="hidden sm:inline">Düstur</span>
              </button>
            </>
          )}

          <button
            onClick={finish.onClick}
            disabled={finish.disabled}
            className="flex min-h-11 cursor-pointer items-center rounded-btn bg-bg px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60 md:px-5"
          >
            {finish.label}
          </button>
        </div>
      </div>

      {progress !== null && (
        <div className="h-1 w-full bg-on-primary/15">
          <div className="h-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
    </header>
  );
}
