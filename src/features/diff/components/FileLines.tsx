import { useRef, type ReactNode } from "react";

import { InlineError } from "@/shared/components/InlineError";
import type { DiffLineDto, FileDiffDto } from "@/shared/ipc/bindings";

import { useFileViewPages, type FileViewRequest } from "../api/view";
import { useGutterDrag } from "../hooks/useGutterDrag";
import { ROW_WIDTH_STYLE, useRowWidth } from "../hooks/useRowWidth";
import { rowAt, useVirtualRows } from "../hooks/useVirtualRows";
import { MAX_SHOWN_ROWS, ROW_HEIGHT_PX } from "../lib/constants";
import { gutterDigits } from "../lib/format";
import { REGION_CLASSES } from "../lib/region";
import { TRUNCATED_NOTE } from "../lib/rowStyles";
import { LineText } from "./LineText";

const counts = new Intl.NumberFormat("en-US");

/** A column before the line numbers, such as blame's commit of each line. */
export interface LineGutter {
  /** Its width, as a CSS length. */
  width: string;
  /** Its content beside line `line` (1-based). */
  render: (line: number) => ReactNode;
}

interface FileRowProps {
  line: DiffLineDto | undefined;
  digits: number;
  gutter: LineGutter | undefined;
}

/** One line of the file: its gutter, its number and its text. */
function FileRow({ line, digits, gutter }: FileRowProps) {
  if (!line) return null;
  const gutterCell = gutter && (
    <span className="shrink-0 border-r border-border" style={{ width: gutter.width }}>
      {line.newLine !== null && gutter.render(line.newLine)}
    </span>
  );
  if (line.kind === "noNewline") {
    return (
      <div className="flex h-full w-max min-w-full text-muted-foreground italic select-none">
        <span className="sticky left-0 flex shrink-0 bg-background">
          {gutterCell}
          <span className="border-r border-border px-2">
            <span className="inline-block" style={{ width: `${digits}ch` }} />
          </span>
        </span>
        <span className="pl-3">No newline at end of file</span>
      </div>
    );
  }
  return (
    <div className="flex h-full w-max min-w-full">
      <span className="sticky left-0 flex shrink-0 bg-background">
        {gutterCell}
        <span
          aria-hidden
          data-line-gutter
          className="border-r border-border px-2 text-right text-muted-foreground select-none"
        >
          <span className="inline-block" style={{ width: `${digits}ch` }}>
            {line.newLine ?? ""}
          </span>
        </span>
      </span>
      {/* Fills the row, so a selection can also start after the end of the line. */}
      <span data-line-text className="flex-1 pr-4 pl-3 whitespace-pre select-text">
        <LineText text={line.text} kind="context" highlights={[]} syntax={line.syntax} />
        {line.truncated && (
          <span className="pl-2 text-muted-foreground italic select-none">{TRUNCATED_NOTE}</span>
        )}
      </span>
    </div>
  );
}

interface FileLinesProps {
  request: FileViewRequest;
  view: FileDiffDto;
  /** Accessible name of the scrolling region, e.g. "src/main.rs at 1a2b3c4d". */
  label: string;
  gutter?: LineGutter;
}

/**
 * A file's lines, virtualized like the diff: only the rows on screen are rendered, and their
 * text is fetched in pages. Focus it to scroll with the keyboard.
 */
export function FileLines({ request, view, label, gutter }: FileLinesProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const count = Math.min(view.rows, MAX_SHOWN_ROWS);
  const { first, last, pages, onScroll } = useVirtualRows(viewport, count);
  const results = useFileViewPages(request, pages);
  const failed = results.find((result) => result.error)?.error;
  const digits = gutterDigits(0, view.newLines);
  useRowWidth(viewport, view);
  const onMouseDown = useGutterDrag(viewport);

  const rows = [];
  for (let index = first; index <= last; index++) {
    rows.push(
      <div
        key={index}
        data-row={index}
        className="absolute left-0 min-w-full"
        style={{ top: index * ROW_HEIGHT_PX, height: ROW_HEIGHT_PX, ...ROW_WIDTH_STYLE }}
      >
        <FileRow line={rowAt(results, pages, index)} digits={digits} gutter={gutter} />
      </div>,
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {failed !== undefined && <InlineError error={failed} className="m-2" />}
      {/* A mouse down on the line numbers selects whole lines (`useGutterDrag`). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={viewport}
        role="region"
        aria-label={label}
        // A scrolling region must take focus so the keyboard can scroll it (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${REGION_CLASSES} overflow-auto`}
        onScroll={onScroll}
        onMouseDown={onMouseDown}
      >
        <div style={{ height: count * ROW_HEIGHT_PX }}>{rows}</div>
      </div>
      {view.rows > count && (
        <p className="shrink-0 border-t border-border px-3 py-1 text-xs text-muted-foreground">
          Showing the first {counts.format(count)} of {counts.format(view.rows)} lines.
        </p>
      )}
    </div>
  );
}
