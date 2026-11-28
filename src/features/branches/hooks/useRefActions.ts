import { useMemo } from "react";

import type { RefActions } from "@/features/graph";
import {
  openInteractive,
  openMerge,
  openPick,
  openRebase,
  openReset,
  useBisectActions,
} from "@/features/operations";
import { openArchive, openCreatePatches } from "@/features/patches";
import { startJob } from "@/features/jobs";
import { useActiveRepository } from "@/features/repositories";
import { useAppSettings } from "@/features/settings";
import { commands, unwrap } from "@/shared/ipc/client";

import { useCheckoutBranch, useCheckoutResetLocal } from "../api/branches";
import { toastCheckout } from "../lib/checkoutToast";
import { branchOfRemote } from "../lib/names";
import { openBranchDialog } from "../store/dialog";
import { useRefNames } from "./useRefNames";

/**
 * Branch and tag actions for one repository: checking out a local branch, and checking out and
 * resetting one to its remote branch, run at once (a toast tells how it went, with git's words
 * when it refused); the rest open their dialog.
 */
export function useRefActions(repoId: number): RefActions {
  const checkout = useCheckoutBranch(repoId).mutateAsync;
  const resetLocal = useCheckoutResetLocal(repoId).mutateAsync;
  const names = useRefNames(repoId);
  const bisect = useBisectActions(repoId);
  const active = useActiveRepository().summary;
  // Archives run as jobs, which open the repository by its folder.
  const path = active?.id === repoId ? active.path : undefined;
  const branch = active?.head.kind === "branch" ? active.head.name : null;
  const scriptList = useAppSettings().scripts;
  const scripts = useMemo(() => scriptList.map((script) => script.name), [scriptList]);
  return useMemo(
    () => ({
      checkoutBranch: (name) => {
        toastCheckout(() => checkout(name), {
          loading: `Checking out ${name}…`,
          done: () => `Switched to ${name}`,
          failed: `Could not check out ${name}`,
        });
      },
      localOf: (remote) => {
        const local = branchOfRemote(remote);
        return local !== remote && names.branches.has(local) ? local : null;
      },
      checkoutResetLocal: (local, remote) => {
        toastCheckout(() => resetLocal({ local, remote }), {
          loading: `Checking out ${local} at ${remote}…`,
          done: (moved) =>
            moved === 0
              ? `Switched to ${local}`
              : `Switched to ${local}, moved ${moved.toLocaleString()} ${moved === 1 ? "commit" : "commits"} forward to ${remote}`,
          failed: `Could not check out ${local} at ${remote}`,
        });
      },
      checkoutCommit: (commit) => {
        openBranchDialog({ kind: "checkout-commit", repoId, commit });
      },
      checkoutRemote: (remote) => {
        openBranchDialog({ kind: "checkout-remote", repoId, remote });
      },
      createBranch: (start) => {
        openBranchDialog({ kind: "create-branch", repoId, start });
      },
      createTag: (start) => {
        openBranchDialog({ kind: "create-tag", repoId, start });
      },
      renameBranch: (branch) => {
        openBranchDialog({ kind: "rename-branch", repoId, branch });
      },
      pushBranch: (branch) => {
        openBranchDialog({ kind: "push-branch", repoId, branch });
      },
      pushTag: (tag) => {
        openBranchDialog({ kind: "push-tag", repoId, tag });
      },
      deleteOnRemote: (reference) => {
        openBranchDialog({ kind: "delete-on-remote", repoId, reference });
      },
      deleteRef: (reference) => {
        openBranchDialog({ kind: "delete", repoId, reference });
      },
      merge: (source) => {
        openMerge(repoId, source);
      },
      cherryPick: (commit) => {
        openPick(repoId, "cherryPick", commit);
      },
      revert: (commit) => {
        openPick(repoId, "revert", commit);
      },
      rebase: (onto) => {
        openRebase(repoId, onto);
      },
      interactiveRebase: (from) => {
        openInteractive(repoId, from);
      },
      reset: (commit, options) => {
        openReset(repoId, commit, options?.restore === true);
      },
      bisect,
      createPatches: (commit) => {
        openCreatePatches(repoId, commit);
      },
      saveArchive: (commit, name) => {
        if (path) openArchive(repoId, path, commit, name);
      },
      scripts,
      runScript: (commit, name) => {
        if (!path) return;
        const request = { path, name, sha: commit.revision, subject: commit.subject, branch };
        startJob(unwrap(commands.runScript(request)), "script");
      },
    }),
    [bisect, branch, checkout, names, path, repoId, resetLocal, scripts],
  );
}
