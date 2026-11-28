import { render, screen } from "@testing-library/react";

import type { RefLabel } from "@/shared/ipc/bindings";

import { CommitLabels } from "./CommitLabels";

const refBadge = (label: RefLabel) => <span key={label.name}>{label.name}</span>;

describe("CommitLabels", () => {
  it("stacks the superproject's branches and the stashes, one stack each", () => {
    render(
      <CommitLabels
        refs={[{ kind: "branch", name: "main", isHead: true }]}
        refBadge={refBadge}
        superproject={{ superproject: "app", branches: ["main", "release"] }}
        stashes={[
          { index: 0, message: "On main: two" },
          { index: 1, message: "On main: one" },
        ]}
      />,
    );
    const titles = screen.getAllByTestId("label-stack").map((stack) => stack.title);
    expect(titles).toEqual([
      "2 branches of app record this commit: main, release",
      "2 stashes: stash@{0}, stash@{1}",
    ]);
    // A single branch stays a badge of its own.
    expect(screen.getByText("main")).toBeInTheDocument();
  });

  it("draws one superproject branch as one badge", () => {
    render(
      <CommitLabels
        refs={[]}
        refBadge={refBadge}
        superproject={{ superproject: "app", branches: ["main"] }}
        stashes={[]}
      />,
    );
    expect(screen.queryByTestId("label-stack")).not.toBeInTheDocument();
    expect(screen.getByText("app: main")).toBeInTheDocument();
  });
});
