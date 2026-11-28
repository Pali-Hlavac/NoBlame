import { useState, type ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

/** How far each label behind the first one shows, in CSS pixels. */
const PEEK_PX = 5;
/** Labels drawn behind the first one at most; more do not make the stack any wider. */
const MAX_BEHIND = 3;

interface LabelStackProps<T> {
  /** Two or more labels of one kind on one commit, the one to show on top first. */
  items: readonly T[];
  /** One label's badge (its own tooltip and buttons). */
  badge: (item: T) => ReactNode;
  /** A label's name, for the stack's tooltip. */
  nameOf: (item: T) => string;
  /** "tags", "branches", ...: the stack's tooltip reads "3 tags: …". */
  noun: string;
  /** The colour of the cards behind the first one, as the badges of this kind have. */
  cardClassName: string;
}

/**
 * Several labels of one kind on one commit, stacked like playing cards: the first one, with
 * the edges of the others peeking out behind it, so the commit message keeps its room.
 * Hovering spreads them out side by side, each with its own tooltip.
 */
export function LabelStack<T>({ items, badge, nameOf, noun, cardClassName }: LabelStackProps<T>) {
  const [open, setOpen] = useState(false);
  const [first, ...rest] = items;
  if (first === undefined) return null;
  const behind = Math.min(rest.length, MAX_BEHIND);
  return (
    <span
      data-testid="label-stack"
      className="relative inline-flex shrink-0 items-center gap-1.5"
      style={open ? undefined : { paddingRight: behind * PEEK_PX }}
      title={open ? undefined : `${items.length} ${noun}: ${items.map(nameOf).join(", ")}`}
      onMouseEnter={() => {
        setOpen(true);
      }}
      onMouseLeave={() => {
        setOpen(false);
      }}
    >
      {open ? (
        items.map((item) => badge(item))
      ) : (
        <>
          {/* The furthest card first, so nearer ones cover it. Each card is opaque (the
              page's background under its colour), so tinted kinds do not show through. */}
          {Array.from({ length: behind }, (_, index) => behind - index).map((depth) => (
            <span
              key={depth}
              aria-hidden
              className="absolute inset-y-0 rounded bg-background ring-1 ring-background"
              style={{ left: depth * PEEK_PX, right: (behind - depth) * PEEK_PX }}
            >
              <span className={cn("absolute inset-0 rounded", cardClassName)} />
            </span>
          ))}
          <span className="relative inline-flex rounded bg-background">{badge(first)}</span>
        </>
      )}
    </span>
  );
}
