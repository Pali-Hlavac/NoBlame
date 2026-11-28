import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";

/** Custom property on the scrolling element: the widest row rendered so far. */
const WIDTH_PROPERTY = "--diff-row-width";

/** Style of each row: at least the region's width, or the widest row's. */
export const ROW_WIDTH_STYLE: CSSProperties = {
  minWidth: `max(100%, var(${WIDTH_PROPERTY}, 0px))`,
};

/**
 * Makes the rows of a list that scrolls sideways (styled with `ROW_WIDTH_STYLE`) as wide as the
 * widest row rendered so far: added and removed lines then keep their colour to the end of a
 * long line, and a selection can start in the space after any line. Measured from the
 * scrolling element after each render (the rows are absolutely placed, so their parent does not
 * grow with them) and kept in a custom property, so nothing re-renders. Starts again when
 * `resetKey` changes (another file or diff).
 */
export function useRowWidth(viewport: RefObject<HTMLDivElement | null>, resetKey: unknown): void {
  const widest = useRef({ key: resetKey, px: 0 });
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    if (widest.current.key !== resetKey) {
      widest.current = { key: resetKey, px: 0 };
      element.style.removeProperty(WIDTH_PROPERTY);
    }
    const width = element.scrollWidth;
    if (width > widest.current.px) {
      widest.current.px = width;
      element.style.setProperty(WIDTH_PROPERTY, `${width}px`);
    }
  });
}
