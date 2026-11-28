import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { useElementSize } from "@/shared/hooks/useElementSize";
import { useKeepFocus } from "@/shared/hooks/useKeepFocus";
import { cn } from "@/shared/lib/cn";
import { ACTIVE_ROW_FOCUS, LIST_FOCUS_GROUP } from "@/shared/lib/focusStyles";
import { nextRow } from "@/shared/lib/listNavigation";

/** How a row was reached, for lists that choose several rows (Ctrl or Cmd, Shift, a right click). */
export interface RowGesture {
  /** Ctrl, or Cmd on macOS. */
  ctrl: boolean;
  shift: boolean;
  /** A mouse press, or a key (arrows, Page Up/Down, Home/End, Enter). */
  via: "pointer" | "key";
  /** Not the primary button (a right click opening the context menu). */
  secondary: boolean;
}

function gestureOf(
  event: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean },
  via: RowGesture["via"],
  secondary = false,
): RowGesture {
  return { ctrl: event.ctrlKey || event.metaKey, shift: event.shiftKey, via, secondary };
}

/** Rows rendered above and below the visible ones, so fast scrolling shows no gaps. */
const OVERSCAN_ROWS = 8;

interface VirtualListProps {
  /** Number of rows. */
  count: number;
  /** Height of every row in CSS pixels. */
  rowHeight: number;
  /** Accessible name of the list. */
  label: string;
  /** Row with keyboard focus (highlighted); controlled by the caller. */
  activeIndex: number | undefined;
  onActiveChange: (index: number, gesture: RowGesture) => void;
  /** Enter, or pressing the mouse on a row. */
  onActivate: (index: number, gesture: RowGesture) => void;
  /** Rows chosen besides the active one (lists that choose several); the active row when unset. */
  selected?: (index: number) => boolean;
  /** Content of one row. */
  renderRow: (index: number, active: boolean) => ReactNode;
  /** Accessible text of one row (screen readers announce it). */
  rowLabel: (index: number) => string;
  /**
   * Tree semantics (role `tree`): each row's level (1 at the top) and whether it is an open
   * folder (`undefined` for rows that do not open).
   */
  tree?: { level: (index: number) => number; expanded: (index: number) => boolean | undefined };
  /** Keys the list does not handle itself (a tree's Left and Right); true when handled. */
  onKey?: (key: string, activeIndex: number | undefined, event: KeyboardEvent) => boolean;
  /** The rows rendered (on screen plus overscan) changed: fetch their pages. */
  onRangeChange?: (first: number, last: number) => void;
  className?: string;
}

/**
 * A long list with fixed-height rows that renders only what is on screen. Keyboard: arrows,
 * Page Up/Down, Home/End move the active row; Enter activates it. One tab stop, like a listbox
 * (or a tree). Pressing a row with the primary button activates it; other buttons only make it
 * active, so a context menu can open for it.
 */
export function VirtualList(props: VirtualListProps) {
  const { count, rowHeight, label, activeIndex, onActiveChange, onActivate } = props;
  const scrollRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(scrollRef);
  const [scrollTop, setScrollTop] = useState(0);
  const idPrefix = useId();
  const focusInside = useKeepFocus(scrollRef);

  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN_ROWS);
  const last = Math.min(
    count - 1,
    Math.ceil((scrollTop + size.height) / rowHeight) + OVERSCAN_ROWS,
  );

  const { onRangeChange } = props;
  useEffect(() => {
    onRangeChange?.(first, last);
  }, [first, last, onRangeChange]);

  // Keep the active row visible when it changes.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element || activeIndex === undefined) return;
    const top = activeIndex * rowHeight;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (top + rowHeight > element.scrollTop + element.clientHeight) {
      element.scrollTop = top + rowHeight - element.clientHeight;
    }
  }, [activeIndex, rowHeight]);

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Enter" && activeIndex !== undefined) {
      event.preventDefault();
      onActivate(activeIndex, gestureOf(event, "key"));
      return;
    }
    if (props.onKey?.(event.key, activeIndex, event)) {
      event.preventDefault();
      return;
    }
    const next = nextRow(event.key, activeIndex, count, Math.floor(size.height / rowHeight));
    if (next === null) return;
    event.preventDefault();
    onActiveChange(next, gestureOf(event, "key"));
  };

  const rows = [];
  for (let index = first; index <= last; index++) {
    const active = index === activeIndex;
    rows.push(
      <div
        key={index}
        id={`${idPrefix}-${index}`}
        role={props.tree ? "treeitem" : "option"}
        aria-selected={props.selected ? props.selected(index) : active}
        aria-label={props.rowLabel(index)}
        aria-level={props.tree?.level(index)}
        aria-expanded={props.tree?.expanded(index)}
        className={cn("absolute right-0 left-0", active && ACTIVE_ROW_FOCUS)}
        style={{ top: index * rowHeight, height: rowHeight }}
        onMouseDown={(event) => {
          const gesture = gestureOf(event, "pointer", event.button !== 0);
          // Shift+click chooses a range of rows, not the text between them.
          if (event.shiftKey) {
            event.preventDefault();
            scrollRef.current?.focus({ preventScroll: true });
          }
          onActiveChange(index, gesture);
          if (event.button === 0) onActivate(index, gesture);
        }}
      >
        {props.renderRow(index, active)}
      </div>,
    );
  }

  return (
    <div
      ref={scrollRef}
      role={props.tree ? "tree" : "listbox"}
      aria-label={label}
      aria-multiselectable={props.selected ? true : undefined}
      aria-activedescendant={
        activeIndex !== undefined && activeIndex >= first && activeIndex <= last
          ? `${idPrefix}-${activeIndex}`
          : undefined
      }
      tabIndex={0}
      className={cn("relative min-h-0 overflow-auto", LIST_FOCUS_GROUP, props.className)}
      onScroll={(event) => {
        setScrollTop(event.currentTarget.scrollTop);
      }}
      onKeyDown={onKeyDown}
      onFocus={focusInside.onFocus}
      onBlur={focusInside.onBlur}
    >
      <div style={{ height: count * rowHeight }}>{rows}</div>
    </div>
  );
}
