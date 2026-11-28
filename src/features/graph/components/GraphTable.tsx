import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { select as selectAny, useSelection, type Selection } from "@/features/selection";
import type { CommitRowDto, GraphSummary } from "@/shared/ipc/bindings";
import { useElementSize } from "@/shared/hooks/useElementSize";
import { useNow } from "@/shared/hooks/useNow";
import { cn } from "@/shared/lib/cn";
import { LIST_FOCUS_GROUP } from "@/shared/lib/focusStyles";
import { nextRow } from "@/shared/lib/listNavigation";
import { pagesFor } from "@/shared/lib/paging";

import { compareRows } from "../api/compare";
import { useCommitPages } from "../api/graph";
import { useBlockCache } from "../hooks/useBlockCache";
import { useColumnLayout } from "../hooks/useColumnLayout";
import { usePalette } from "../hooks/usePalette";
import { useSelectionHighlight } from "../hooks/useSelectionHighlight";
import { useSuperprojectLabels } from "../hooks/useSuperprojectLabels";
import { useUpstreamLinks } from "../hooks/useUpstreamLinks";
import { useWorkingTreeRows } from "../hooks/useWorkingTreeRows";
import {
  GRAPH_PADDING_PX,
  LANE_WIDTH_PX,
  MAX_VISIBLE_LANES,
  PAGE_ROWS,
  PREFETCH_MARGIN,
  ROW_HEIGHT_PX,
} from "../lib/constants";
import { displayRows, indexOfSelection, selectionAt } from "../lib/displayRows";
import { computeViewport, scrollTopToReveal } from "../lib/viewport";
import { useGraphViewStore } from "../store/graphView";
import { CommitContextMenu } from "./CommitContextMenu";
import { CompareHint } from "./CompareHint";
import { GraphCanvas } from "./GraphCanvas";
import { GraphHeader } from "./GraphHeader";
import { GraphRows } from "./GraphRows";

/** Relative dates ("5 min ago") are refreshed this often. */
const RELATIVE_DATE_REFRESH_MS = 60_000;

interface GraphTableProps {
  repoId: number;
  repoPath: string;
  /** Not a bare repository (the commit menu offers comparing with the working tree). */
  hasWorkingTree: boolean;
  summary: GraphSummary;
}

/**
 * The commit list: a scrollable spacer with a sticky layer holding the canvas and the rows.
 * Working tree rows (if any) come first; "display indexes" count them, graph rows do not.
 */
export function GraphTable({ repoId, repoPath, hasWorkingTree, summary }: GraphTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(scrollRef);
  const [scrollTop, setScrollTop] = useState(
    () => useGraphViewStore.getState().scrollTop[repoPath] ?? 0,
  );
  const selection = useSelection(repoPath);
  const selectedRow = selection?.kind === "commit" ? selection.row : undefined;
  const { cache, version } = useBlockCache(repoId);
  const palette = usePalette();
  // A working tree row stands for HEAD: its history is what the changes would be committed on.
  const highlightedRow =
    selection === undefined || selection.kind === "commit"
      ? selectedRow
      : (summary.headRow ?? undefined);
  const highlight = useSelectionHighlight(repoId, repoPath, highlightedRow);
  const idPrefix = useId();
  const linkOf = useUpstreamLinks(repoId);
  const superprojectOf = useSuperprojectLabels(repoId);

  const rowCount = summary.rows;
  const rows = displayRows(useWorkingTreeRows(repoId), rowCount);
  const viewport = useMemo(
    () => computeViewport(scrollTop, size.height, rows.count),
    [scrollTop, size.height, rows.count],
  );
  // The same window in graph rows, for the canvas and the commit text.
  const offsetPx = rows.offset * ROW_HEIGHT_PX;
  const graphViewport = useMemo(
    () => ({
      ...viewport,
      virtualTop: viewport.virtualTop - offsetPx,
      firstRow: Math.max(0, viewport.firstRow - rows.offset),
      lastRow: viewport.lastRow - rows.offset,
    }),
    [viewport, offsetPx, rows.offset],
  );
  const selectedIndex = indexOfSelection(rows, selection);
  const autoGraphWidth =
    GRAPH_PADDING_PX * 2 +
    Math.min(Math.max(summary.maxLanes, 1), MAX_VISIBLE_LANES) * LANE_WIDTH_PX;
  const {
    layout: columns,
    dateDisplay,
    showMessageBody,
    actions,
  } = useColumnLayout(size.width, autoGraphWidth);
  const nowMs = useNow(RELATIVE_DATE_REFRESH_MS, dateDisplay === "relative");

  const pages = pagesFor(
    graphViewport.firstRow,
    Math.max(graphViewport.lastRow, 0),
    PAGE_ROWS,
    PREFETCH_MARGIN,
    Math.ceil(rowCount / PAGE_ROWS),
  );
  // The highlighted commit's text gives its author, also when it is scrolled out of view.
  if (highlight.row !== undefined) {
    const page = Math.floor(highlight.row / PAGE_ROWS);
    if (!pages.includes(page)) pages.push(page);
  }
  const pageResults = useCommitPages(repoId, summary.generation, pages);
  const rowText = (row: number): CommitRowDto | undefined => {
    const index = pages.indexOf(Math.floor(row / PAGE_ROWS));
    return pageResults[index]?.data?.[row % PAGE_ROWS];
  };

  // Restore the scroll position, or reveal the selection (HEAD the first time the repository
  // is shown, or the selected commit after a filter change).
  useEffect(() => {
    const element = scrollRef.current;
    if (!element || size.height === 0) return;
    const remembered = useGraphViewStore.getState().scrollTop[repoPath];
    if (remembered !== undefined) {
      element.scrollTop = remembered;
      return;
    }
    if (!selection && summary.headRow !== null) {
      selectAny(repoPath, { kind: "commit", row: summary.headRow });
    }
    const target =
      selectedIndex ?? (summary.headRow === null ? undefined : summary.headRow + rows.offset);
    if (target !== undefined) {
      element.scrollTop = scrollTopToReveal(target, 0, size.height, rows.count);
    }
    // Only when the view (re)appears with a measured size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.height > 0, repoPath]);

  // Keep the selection visible, also when another module selects a commit (a parent, a
  // branch). Skipped on mount so a remembered scroll position wins.
  const shownIndex = useRef(selectedIndex);
  useEffect(() => {
    const element = scrollRef.current;
    if (selectedIndex === shownIndex.current || selectedIndex === undefined || !element) return;
    shownIndex.current = selectedIndex;
    element.scrollTop = scrollTopToReveal(
      selectedIndex,
      element.scrollTop,
      size.height,
      rows.count,
    );
  }, [selectedIndex, size.height, rows.count]);

  const highlightAuthor =
    highlight.row === undefined ? undefined : rowText(highlight.row)?.authorEmail.toLowerCase();

  const choose = (index: number) => {
    const next: Selection | undefined = selectionAt(rows, index);
    if (!next) return;
    highlight.restore();
    selectAny(repoPath, next);
  };

  // Ctrl+click: the selection stays, the compare tab compares it with the clicked commit.
  const compareWith = (index: number) => {
    const other = selectionAt(rows, index);
    if (selectedRow === undefined || other?.kind !== "commit") choose(index);
    else if (other.row !== selectedRow) void compareRows(repoId, repoPath, selectedRow, other.row);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && highlight.row !== undefined) {
      event.preventDefault();
      highlight.dismiss();
      return;
    }
    const page = Math.floor(size.height / ROW_HEIGHT_PX);
    const index = nextRow(event.key, selectedIndex, rows.count, page);
    if (index === null) return;
    event.preventDefault();
    choose(index);
  };

  const selectedText = selectedRow === undefined ? undefined : rowText(selectedRow);
  const compareFrom =
    selectedRow === undefined || selectedIndex === undefined
      ? undefined
      : { index: selectedIndex, id: selectedText?.id, summary: selectedText?.summary };

  const visible =
    selectedIndex !== undefined &&
    selectedIndex >= viewport.firstRow &&
    selectedIndex <= viewport.lastRow;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <GraphHeader columns={columns} actions={actions} />
      <CommitContextMenu
        repoId={repoId}
        repoPath={repoPath}
        row={selectedRow}
        commit={selectedText}
        hasWorkingTree={hasWorkingTree}
        highlighted={highlight.enabled ? highlight.row === selectedRow : undefined}
        onToggleHighlight={() => {
          if (highlight.row === selectedRow) highlight.dismiss();
          else highlight.restore();
        }}
      >
        <div
          ref={scrollRef}
          role="listbox"
          aria-label={`Commit history, ${rowCount} commits`}
          aria-activedescendant={visible ? `${idPrefix}-${selectedIndex}` : undefined}
          tabIndex={0}
          className={cn(
            "relative min-h-0 flex-1 [scrollbar-gutter:stable] overflow-x-hidden overflow-y-auto",
            LIST_FOCUS_GROUP,
          )}
          onScroll={(event) => {
            const top = event.currentTarget.scrollTop;
            setScrollTop(top);
            useGraphViewStore.getState().rememberScroll(repoPath, top);
          }}
          onKeyDown={onKeyDown}
        >
          <div style={{ height: viewport.spacerHeight }}>
            {/* No taller than the spacer: while the pane shrinks, `size` is a frame late, and a
              taller layer would flash a scrollbar on short histories. */}
            <div
              className="sticky top-0 overflow-hidden"
              style={{ height: Math.min(size.height, viewport.spacerHeight) }}
            >
              <GraphRows
                firstIndex={viewport.firstRow}
                lastIndex={viewport.lastRow}
                virtualTop={viewport.virtualTop}
                rows={rows}
                columns={columns}
                dateDisplay={dateDisplay}
                showMessageBody={showMessageBody}
                nowMs={nowMs}
                rowText={rowText}
                selectedIndex={selectedIndex}
                highlightAuthor={highlightAuthor}
                linkOf={linkOf}
                superprojectOf={superprojectOf}
                onFollow={(row) => {
                  choose(row + rows.offset);
                }}
                onSelect={choose}
                onCompare={compareWith}
                idPrefix={idPrefix}
              />
              {columns.graphWidthPx > 0 && (
                <GraphCanvas
                  width={columns.graphWidthPx}
                  height={size.height}
                  viewport={graphViewport}
                  rowCount={rowCount}
                  blockRows={summary.blockRows}
                  cache={cache}
                  version={version}
                  palette={palette}
                  highlight={highlight}
                  workingTree={{ count: rows.offset, headRow: summary.headRow }}
                />
              )}
            </div>
          </div>
        </div>
      </CommitContextMenu>
      <CompareHint
        target={scrollRef}
        selected={compareFrom}
        isCommit={(index) => index < rows.count && rows.artificial[index] === undefined}
      />
    </div>
  );
}
