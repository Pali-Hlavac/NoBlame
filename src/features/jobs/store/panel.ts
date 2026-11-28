/**
 * Whether the jobs list (the status bar's popover) is open, which job's log it shows, and up to
 * which job the user has seen the list (a failure after that turns the status bar entry red).
 */
import { create } from "zustand";

interface JobsPanelState {
  open: boolean;
  /** The job whose log is unfolded, if any. */
  expanded: number | null;
  /** The newest job id shown while the list was open (ids only grow). */
  seenUpTo: number;
}

export const useJobsPanel = create<JobsPanelState>(() => ({
  open: false,
  expanded: null,
  seenUpTo: 0,
}));

/** The list showed every job up to `id`: their failures are no longer news. */
export function markJobsSeen(id: number): void {
  useJobsPanel.setState((state) => (id > state.seenUpTo ? { seenUpTo: id } : state));
}

/** Opens the jobs list, with `job`'s log unfolded when given. */
export function showJobs(job?: number): void {
  useJobsPanel.setState((state) => ({ open: true, expanded: job ?? state.expanded }));
}

export function setJobsOpen(open: boolean): void {
  useJobsPanel.setState({ open });
}

export function toggleJobLog(job: number): void {
  useJobsPanel.setState((state) => ({ expanded: state.expanded === job ? null : job }));
}
