import type { RefLabel } from "@/shared/ipc/bindings";

import { labelGroups } from "./labelGroups";

const label = (kind: RefLabel["kind"], name: string, isHead = false): RefLabel => ({
  kind,
  name,
  isHead,
});

describe("labelGroups", () => {
  it("keeps every label alone with fewer than two of a kind", () => {
    const labels = [label("branch", "main"), label("remote", "origin/main"), label("tag", "v1")];
    expect(labelGroups(labels)).toEqual([[labels[0]], [labels[1]], [labels[2]]]);
  });

  it("gathers two or more of a kind where the first one was", () => {
    const main = label("branch", "main");
    const v1 = label("tag", "v1");
    const origin = label("remote", "origin/main");
    const v2 = label("tag", "v2");
    expect(labelGroups([main, v1, origin, v2])).toEqual([[main], [v1, v2], [origin]]);
  });

  it("stacks local and remote branches each on their own", () => {
    const main = label("branch", "main");
    const dev = label("branch", "dev");
    const origin = label("remote", "origin/main");
    const upstream = label("remote", "upstream/main");
    expect(labelGroups([main, dev, origin, upstream])).toEqual([
      [main, dev],
      [origin, upstream],
    ]);
  });

  it("puts the branch HEAD points to on top of its stack", () => {
    const dev = label("branch", "dev");
    const main = label("branch", "main", true);
    expect(labelGroups([dev, main])).toEqual([[main, dev]]);
  });

  it("never stacks a detached HEAD or bisect marks", () => {
    const head = label("head", "HEAD", true);
    const bad = label("bisect", "bad");
    const good = label("bisect", "good");
    expect(labelGroups([head, bad, good])).toEqual([[head], [bad], [good]]);
  });
});
