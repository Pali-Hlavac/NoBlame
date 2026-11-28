import { render, screen } from "@testing-library/react";

import { SuperprojectBadge } from "./SuperprojectBadge";

describe("SuperprojectBadge", () => {
  it("names the superproject's branch recording the commit", () => {
    render(<SuperprojectBadge superproject="app" branch="release" />);
    const badge = screen.getByText("app: release").parentElement;
    expect(badge).toHaveAttribute("title", "In app, release records this commit");
  });
});
