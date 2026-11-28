/**
 * Focus indicators of big focusable areas, quieter than the yellow ring of buttons and fields.
 *
 * Lists (the Commit lists, the graph, trees) draw no frame around themselves: the row under the
 * keyboard cursor gets a thin outline while the list has keyboard focus, as in file managers.
 * Pressing Space or Shift in a list made the browser draw the ring around the whole list.
 *
 * Areas without rows (the diff, the Git output) show their ring only when they were reached
 * with Tab: `installTabFocus` marks the document from a Tab press until the next mouse press.
 */

/** On the focusable list element: names the group its rows look at. */
export const LIST_FOCUS_GROUP = "group/list outline-none";

/** On the active row of such a list: a thin outline while the list has keyboard focus. */
export const ACTIVE_ROW_FOCUS =
  "group-focus-visible/list:outline-1 group-focus-visible/list:-outline-offset-1 group-focus-visible/list:outline-muted-foreground";

/** On a focusable area without rows: the ring, only when it was reached with Tab. */
export const TAB_FOCUS_RING =
  "outline-none tab-focus:ring-2 tab-focus:ring-ring tab-focus:ring-inset";

/** Attribute on `<html>` from a Tab press until the next mouse press (`tab-focus` variant). */
export const TAB_FOCUS_ATTRIBUTE = "data-tab-focus";

/** Installs the listeners behind `TAB_FOCUS_RING`; returns a function removing them (tests). */
export function installTabFocus(): () => void {
  const root = document.documentElement;
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Tab") root.setAttribute(TAB_FOCUS_ATTRIBUTE, "");
  };
  const onPointerDown = (): void => {
    root.removeAttribute(TAB_FOCUS_ATTRIBUTE);
  };
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("pointerdown", onPointerDown, true);
  return () => {
    window.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("pointerdown", onPointerDown, true);
    root.removeAttribute(TAB_FOCUS_ATTRIBUTE);
  };
}
