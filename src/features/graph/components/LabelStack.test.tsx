import { fireEvent, render, screen } from "@testing-library/react";

import { LabelStack } from "./LabelStack";

const names = ["v1.0", "v1.0.1", "stable"];

function renderStack() {
  render(
    <LabelStack
      items={names}
      badge={(name) => <span key={name}>{name}</span>}
      nameOf={(name) => name}
      noun="tags"
      cardClassName="bg-ref-tag"
    />,
  );
  return screen.getByTestId("label-stack");
}

describe("LabelStack", () => {
  it("shows the first label, and every label side by side while hovered", () => {
    const stack = renderStack();
    expect(stack).toHaveAttribute("title", "3 tags: v1.0, v1.0.1, stable");
    expect(screen.getByText("v1.0")).toBeInTheDocument();
    expect(screen.queryByText("stable")).not.toBeInTheDocument();

    fireEvent.mouseEnter(stack);
    expect(screen.getByText("stable")).toBeInTheDocument();
    expect(screen.getByText("v1.0.1")).toBeInTheDocument();
    expect(stack).not.toHaveAttribute("title");

    fireEvent.mouseLeave(stack);
    expect(screen.queryByText("stable")).not.toBeInTheDocument();
  });
});
