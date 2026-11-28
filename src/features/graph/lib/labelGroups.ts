/**
 * How a commit's labels are drawn: each one alone, except two or more local branches, remote
 * branches or tags, each kind then one stack of cards.
 */
import type { RefLabel } from "@/shared/ipc/bindings";

/** The kinds that stack when a commit has two or more of them. */
const STACKED_KINDS: ReadonlySet<RefLabel["kind"]> = new Set(["branch", "remote", "tag"]);

/**
 * The labels in order, each in a group of its own, but all labels of a stacking kind together
 * in one group where the first of them was. The branch HEAD points to goes first in its group,
 * so it stays on top of the stack.
 */
export function labelGroups(labels: readonly RefLabel[]): RefLabel[][] {
  const byKind = new Map<RefLabel["kind"], RefLabel[]>();
  for (const label of labels) {
    if (!STACKED_KINDS.has(label.kind)) continue;
    const group = byKind.get(label.kind);
    if (group) group.push(label);
    else byKind.set(label.kind, [label]);
  }
  const groups: RefLabel[][] = [];
  for (const label of labels) {
    const group = byKind.get(label.kind);
    if (!group || group.length < 2) groups.push([label]);
    else if (label === group[0]) groups.push(headFirst(group));
  }
  return groups;
}

function headFirst(group: RefLabel[]): RefLabel[] {
  const head = group.find((label) => label.isHead);
  return head ? [head, ...group.filter((label) => label !== head)] : group;
}
