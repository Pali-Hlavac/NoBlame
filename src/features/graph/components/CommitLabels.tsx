import type { ReactNode } from "react";

import type { RefLabel, StashLabel } from "@/shared/ipc/bindings";

import type { SuperprojectLabel } from "../hooks/useSuperprojectLabels";
import { labelGroups } from "../lib/labelGroups";
import { LabelStack } from "./LabelStack";
import { StashBadge } from "./StashBadge";
import { SuperprojectBadge } from "./SuperprojectBadge";

/** What a stack of each kind is called in its tooltip, and the colour of its cards. */
const STACKS: Partial<Record<RefLabel["kind"], { noun: string; card: string }>> = {
  branch: { noun: "branches", card: "bg-ref-branch" },
  remote: { noun: "remote branches", card: "bg-ref-remote" },
  tag: { noun: "tags", card: "bg-ref-tag" },
};
const STASH_CARD = "bg-kind-stash/20 ring-1 ring-kind-stash ring-inset";
const SUPERPROJECT_CARD = "ring-1 ring-kind-submodules/60 ring-inset";

const labelName = (label: RefLabel) => label.name;
const stashName = (stash: StashLabel) => `stash@{${stash.index}}`;
const stashBadge = (stash: StashLabel) => <StashBadge key={stash.index} stash={stash} />;
const same = (name: string) => name;

interface CommitLabelsProps {
  refs: readonly RefLabel[];
  /** One reference's badge (with its upstream arrow). */
  refBadge: (label: RefLabel) => ReactNode;
  /** In a submodule: the superproject's branches recording this commit. */
  superproject: SuperprojectLabel | undefined;
  stashes: readonly StashLabel[];
}

/**
 * The labels in front of a commit message: references, the superproject's branches and
 * stashes. Two or more of one kind are one stack of cards (`LabelStack`).
 */
export function CommitLabels({ refs, refBadge, superproject, stashes }: CommitLabelsProps) {
  const superprojectBadge =
    superproject &&
    ((branch: string) => (
      <SuperprojectBadge key={branch} superproject={superproject.superproject} branch={branch} />
    ));
  return (
    <>
      {labelGroups(refs).map((group) => {
        const [first] = group;
        const stack = first && STACKS[first.kind];
        if (!first || group.length === 1 || !stack) return group.map(refBadge);
        return (
          <LabelStack
            key={`stack:${first.kind}`}
            items={group}
            badge={refBadge}
            nameOf={labelName}
            noun={stack.noun}
            cardClassName={stack.card}
          />
        );
      })}
      {superproject &&
        superprojectBadge &&
        (superproject.branches.length > 1 ? (
          <LabelStack
            items={superproject.branches}
            badge={superprojectBadge}
            nameOf={same}
            noun={`branches of ${superproject.superproject} record this commit`}
            cardClassName={SUPERPROJECT_CARD}
          />
        ) : (
          superproject.branches.map(superprojectBadge)
        ))}
      {stashes.length > 1 ? (
        <LabelStack
          items={stashes}
          badge={stashBadge}
          nameOf={stashName}
          noun="stashes"
          cardClassName={STASH_CARD}
        />
      ) : (
        stashes.map(stashBadge)
      )}
    </>
  );
}
