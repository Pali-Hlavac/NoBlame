/**
 * Selecting whole lines by dragging over the line numbers or the +/- markers, as in a code
 * editor's gutter. Rows carry `data-row` (their index), gutters `data-line-gutter`, the
 * selectable text of a line `data-line-text`, and each half of a side-by-side row `data-side`.
 * The numbers and markers stay unselectable, so copied text still has no + and -.
 */
import { ROW_HEIGHT_PX } from "./constants";

/** The row index under `clientY` in the scrolling region. */
export function rowIndexAt(region: HTMLElement, clientY: number): number {
  const top = region.getBoundingClientRect().top;
  return Math.max(0, Math.floor((clientY - top + region.scrollTop) / ROW_HEIGHT_PX));
}

/** The text of each rendered row from `from` to `to` (in any order), in one half or both. */
export function lineTexts(
  region: HTMLElement,
  from: number,
  to: number,
  side: string | null,
): Element[] {
  const [low, high] = from <= to ? [from, to] : [to, from];
  const rows = [...region.querySelectorAll("[data-row]")]
    .map((row) => ({ row, index: Number(row.getAttribute("data-row")) }))
    .filter(({ index }) => index >= low && index <= high)
    .sort((a, b) => a.index - b.index);
  const texts: Element[] = [];
  for (const { row } of rows) {
    const scope = side ? row.querySelector(`[data-side="${side}"]`) : row;
    const text = scope?.querySelector("[data-line-text]");
    if (text) texts.push(text);
  }
  return texts;
}

/**
 * Selects the whole text of the rows from `from` to `to`; only rows on screen exist, so the
 * selection starts at the first one still rendered.
 */
export function selectRows(
  region: HTMLElement,
  from: number,
  to: number,
  side: string | null,
): void {
  const selection = window.getSelection();
  if (!selection) return;
  const texts = lineTexts(region, from, to, side);
  const first = texts[0];
  const last = texts.at(-1);
  if (!first || !last) {
    selection.removeAllRanges();
    return;
  }
  selection.setBaseAndExtent(first, 0, last, last.childNodes.length);
}

/** Scrolls the region while the pointer is dragged above or below it. */
export function scrollTowards(region: HTMLElement, clientY: number): void {
  const { top, bottom } = region.getBoundingClientRect();
  if (clientY < top) region.scrollTop -= top - clientY;
  else if (clientY > bottom) region.scrollTop += clientY - bottom;
}

/** Cancels the click that follows a drag, so a drag over line numbers does not choose a line. */
export function swallowNextClick(): void {
  const swallow = (event: Event): void => {
    event.stopPropagation();
    event.preventDefault();
  };
  window.addEventListener("click", swallow, { capture: true, once: true });
  // The click, if any, comes right after the mouse up; never swallow a later one.
  setTimeout(() => {
    window.removeEventListener("click", swallow, { capture: true });
  }, 0);
}
