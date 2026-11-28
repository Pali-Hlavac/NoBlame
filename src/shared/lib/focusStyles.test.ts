import { TAB_FOCUS_ATTRIBUTE, installTabFocus } from "./focusStyles";

describe("installTabFocus", () => {
  it("marks the document from a Tab press until the next mouse press", () => {
    const remove = installTabFocus();
    const root = document.documentElement;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: " " }));
    expect(root.hasAttribute(TAB_FOCUS_ATTRIBUTE)).toBe(false);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    expect(root.hasAttribute(TAB_FOCUS_ATTRIBUTE)).toBe(true);
    window.dispatchEvent(new Event("pointerdown"));
    expect(root.hasAttribute(TAB_FOCUS_ATTRIBUTE)).toBe(false);
    remove();
  });
});
