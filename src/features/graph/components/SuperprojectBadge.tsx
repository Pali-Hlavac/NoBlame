import { PackageOpenIcon } from "lucide-react";

interface SuperprojectBadgeProps {
  /** The superproject's folder name (`app`). */
  superproject: string;
  /** One of its local branches recording this commit. */
  branch: string;
}

/**
 * In a submodule's graph, on a commit a superproject's branch records: its name, in the
 * submodules' colour, outlined (it is not this repository's reference). Several branches are
 * one badge each, stacked by `CommitLabels`.
 */
export function SuperprojectBadge({ superproject, branch }: SuperprojectBadgeProps) {
  return (
    <span
      title={`In ${superproject}, ${branch} records this commit`}
      className="inline-flex max-w-48 shrink-0 items-center gap-1 rounded px-1.5 text-xs leading-5 text-kind-submodules ring-1 ring-kind-submodules/60 ring-inset"
    >
      <PackageOpenIcon className="size-3 shrink-0" aria-hidden />
      <span className="truncate">
        {superproject}: {branch}
      </span>
    </span>
  );
}
