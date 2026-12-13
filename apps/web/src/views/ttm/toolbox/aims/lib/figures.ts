/**
 * Manifest of AIMS items that have a reference figure available.
 *
 * v1 ships text-only. To add a figure:
 *   1. Drop the image at `public/aims-figures/<item-id>.png` (or .webp).
 *   2. Add the item ID below.
 *   3. Commit & push — figure appears in the app and PDF report.
 *
 * Item IDs are in `src/lib/aims/items.ts` (e.g. "prone-01", "supine-05").
 * See README → "Adding reference figures" for the Nano Banana generation workflow.
 */

const FORMAT: "png" | "webp" = "png";

export const AIMS_FIGURES: ReadonlySet<string> = new Set<string>([
  // Add item IDs here once their figure file is in public/aims-figures/, e.g.:
  // "prone-01",
  // "prone-02",
  // …
]);

export function figureSrcFor(itemId: string): string | null {
  return AIMS_FIGURES.has(itemId) ? `/aims-figures/${itemId}.${FORMAT}` : null;
}
