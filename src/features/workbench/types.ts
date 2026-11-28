import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";

import type { WorkKind } from "@/shared/lib/workKinds";

/**
 * A module: a view that opens in the module dock from the activity bar. Modules know nothing
 * about where they are docked; they read shared state (active repository, selected commit)
 * themselves. Adding one is a feature folder plus one entry in the app's module list.
 */
export interface WorkbenchModule {
  /** Stable id; saved in layouts, so never reuse or rename one. */
  id: string;
  /** Tab title and activity bar label. */
  title: string;
  icon: LucideIcon;
  /** What it is about; colours its icon (`src/shared/lib/workKinds.ts`). */
  kind?: WorkKind;
  /** Id of the shortcut that opens the module (`module.branches`, in `keybindings.ts`). */
  keybinding?: string;
  /** The module's content. */
  component: ComponentType;
  /** Its popup (when popped out) is wide, for content beside its lists; narrow otherwise. */
  popupWide?: boolean;
}

/** A toolbar button. Data, so the app shell decides what the toolbar offers. */
export interface ToolbarAction {
  id: string;
  label: string;
  icon: LucideIcon;
  /** What it is about; colours its icon (`src/shared/lib/workKinds.ts`). */
  kind?: WorkKind;
  /** What the button does; missing for stubs. */
  run?: () => void;
  /** Set for stubs: the milestone that delivers the action (the button is disabled). */
  milestone?: string;
  /**
   * Set while its job runs for the repository on screen ("Pull is running"): the button spins
   * and says so, and does not start another one.
   */
  running?: string;
  /** Related actions in a drop-down next to the button (a split button). */
  menu?: readonly ToolbarAction[];
}
