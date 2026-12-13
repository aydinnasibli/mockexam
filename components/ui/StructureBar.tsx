import type { StructureBlock } from '@/app/(public)/exams/structure';

/**
 * The proportional timing diagram. Once it scrolls into view its blocks wipe
 * out from their left edges one after another, in the order a candidate sits
 * them, so the bar reads as time passing. Pure CSS (`data-animate="draw-row"`
 * in globals.css); the reveal script starts it.
 */
interface Props {
  blocks: StructureBlock[];
  /** Total minutes drawn, used to decide which blocks can carry a figure. */
  total: number;
  /** Bar height utility, e.g. `h-8.5` (catalog) or `h-11 lg:h-14` (detail). */
  heightClass: string;
  /** Gap between blocks, e.g. `gap-0.5` or `gap-0.75`. */
  gapClass?: string;
  /** Blocks narrower than this share of the bar have no room for a figure. */
  minFigureShare?: number;
  /** Detail page centres a labelled break block; the catalog leaves it blank. */
  labelBreaks?: boolean;
  figureClass?: string;
}

export default function StructureBar({
  blocks,
  total,
  heightClass,
  gapClass = 'gap-0.5',
  minFigureShare = 0.11,
  labelBreaks = false,
  figureClass = 'pl-2 font-mono text-caption',
}: Props) {
  return (
    <div
      data-animate="draw-row"
      suppressHydrationWarning
      className={`flex items-stretch ${gapClass} ${heightClass}`}
    >
      {blocks.map((block, i) => {
        const showFigure = block.kind === 'module'
          ? block.minutes / total >= minFigureShare
          : labelBreaks;

        return (
          <div
            key={i}
            className={`flex min-w-0.5 items-center overflow-hidden ${block.fill} ${
              block.kind === 'break' && labelBreaks ? 'justify-center' : ''
            }`}
            style={{ flex: block.minutes }}
            title={`${block.label} · ${block.minutes} dəq`}
          >
            {showFigure && (
              <span className={`${figureClass} whitespace-nowrap ${block.figureClass}`}>
                {block.minutes}′
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
