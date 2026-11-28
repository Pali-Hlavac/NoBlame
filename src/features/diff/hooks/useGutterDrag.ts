import type { MouseEvent, RefObject } from "react";

import { rowIndexAt, scrollTowards, selectRows, swallowNextClick } from "../lib/gutterDrag";

/**
 * A mouse down handler for a diff region: pressing the line numbers or a +/- marker selects
 * that line's text, dragging selects every line passed (see `lib/gutterDrag.ts`). In a
 * working tree diff the line numbers choose lines for staging: a click still does that (Shift:
 * a range of lines), and only a drag to another row selects text instead.
 */
export function useGutterDrag(viewport: RefObject<HTMLDivElement | null>) {
  return (event: MouseEvent<HTMLDivElement>): void => {
    const region = viewport.current;
    if (event.button !== 0 || !region || !(event.target instanceof Element)) return;
    const gutter = event.target.closest("[data-line-gutter]");
    if (!gutter) return;
    const choosesLines = gutter.tagName === "BUTTON";
    if (choosesLines && event.shiftKey) return;
    event.preventDefault();
    region.focus({ preventScroll: true });
    const side = gutter.closest("[data-side]")?.getAttribute("data-side") ?? null;
    const anchor = rowIndexAt(region, event.clientY);
    let moved = false;
    if (!choosesLines) selectRows(region, anchor, anchor, side);
    const onMove = (move: globalThis.MouseEvent): void => {
      scrollTowards(region, move.clientY);
      const index = rowIndexAt(region, move.clientY);
      if (index !== anchor) moved = true;
      if (moved || !choosesLines) selectRows(region, anchor, index, side);
    };
    const onUp = (): void => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      if (moved && choosesLines) swallowNextClick();
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };
}
