# Viewing changes

## The files a commit changed

Open **Changed files** from the activity bar (or press **Alt+5**). It lists the files the
selected commit changed:

- **A** added, **M** modified, **D** deleted (struck through), **R** renamed, **C** copied. A
  renamed file shows its old name.
- A merge commit is compared with its first parent. Use **Compared with** to pick another parent.
- A commit that changed more than 5,000 files lists the first 5,000.

Right-click a file (in any file list: Changed files, Commit, Compare, Stash) for more:

- **Open working tree file** opens the file as it is on your disk now, in the program your
  system uses for it. Files that would run as programs (such as `.exe`, `.bat` or, on Windows,
  `.js`) are not opened; use the next item and open them yourself if you trust them.
- **Show in Explorer** (Finder on a Mac) opens its folder with the file selected.
- **Save this version as…** saves the file as it was in that commit.
- **Copy path**, **Copy full path** and **Copy name**.
- **File history** and **Blame**.

## The diff of a file

Click a file, or move through the list with the arrow keys. Its diff appears in the **Diff**
tab, which opens to the right of the commit graph the first time. You can drag the tab anywhere,
and it stays there: choosing another file changes what it shows, not where it is.

- Removed lines are red and start with `-`, added lines are green and start with `+`. The two
  number columns are the line numbers before and after the change.
- Lines starting with `@@` mark where each changed part of the file begins.
- When a line was edited, the words that changed are marked in a stronger colour, so a small
  fix in a long line is easy to spot.
- Code is coloured by its language. You can switch this off in **Settings → Diff**.
- The top of the tab shows the file, its folder and how many lines were added and removed.
- When you select another commit, the Diff tab keeps showing the same file if that commit
  changed it too.
- Click the diff (or press Tab until it is focused) to scroll it with the arrow keys, Page Up
  and Page Down.

The bar at the top of the Diff tab changes how every diff is shown. NoBlame remembers your
choice, and **Settings → Diff** has the same options.

- **Unified** shows one column. **Side by side** shows the old version on the left and the new
  one on the right. In side by side, scroll sideways with the bar under the diff, with
  Shift + mouse wheel, or with the left and right arrow keys.
- **Whitespace**: show every change, or ignore spaces at the end of lines, changes in the amount
  of spaces, or all spaces. Handy when someone re-indented a file. If only whitespace changed,
  the tab says so.
- **Context**: **−** and **+** show fewer or more unchanged lines around each change, and
  **Whole file** shows the whole file. Click **Whole file** again to go back to the number of
  lines you had.

When you change any of these, the line in the middle of the diff stays where it is, so you can
zoom out around the line you are reading.

To copy code from a diff, drag over the lines and press **Ctrl+C** (**⌘C** on a Mac). You get
just the code: no line numbers and no `+` or `-`. In side by side, the selection stays on the
side where you started it. You can also start dragging in the empty space after the end of a
line, even when a long line makes the diff scroll sideways.

To select whole lines, click or drag over the line numbers or the `+` and `-` signs, as in a
code editor. The copied text still has no line numbers and no `+` or `-`. In a diff of changes
you have not committed, a click on the line numbers still chooses the line for staging (see
[Committing](committing.md#staging-part-of-a-file)); dragging from there to another line selects
the text instead.

To look at a file in another program, click the window icon beside its name, **Open in diff
tool**. Choose the program in **Settings → Diff → External diff tool** (the merge tool for
conflicts is chosen just below it, see [Merging](merging.md#when-files-conflict)):

- **Git's diff tool** uses the tool set in your Git configuration (`diff.tool`, for example
  Beyond Compare, Meld or KDiff3). If none is set, NoBlame says so.
- **Visual Studio Code** opens the two versions side by side in VS Code.
- **A command of your own** runs your command with the old and the new file added at the end.
  The program must stay open until you close it (NoBlame removes the copies it made then).

For changes you have not committed, the right side is your file itself, so you can edit it in
the tool.

Images (PNG, JPEG, GIF, WebP, BMP, ICO, AVIF) are shown as pictures: before on the left, after
on the right, with their size in pixels and bytes. A checkerboard shows through transparent
parts.

Some files have no line diff. The tab then says why:

- other binary files (it shows their sizes), including files your repository's
  `.gitattributes` mark as `binary`;
- files larger than 64 MB;
- files that were only renamed, or whose permissions changed.

A submodule shows which commit it pointed to before and after, and the commits in between
([Submodules](submodules.md#what-changed-in-a-submodule)).

In a partial clone (made with `git clone --filter=blob:none`), older versions of files may not be
on your computer yet. NoBlame says so; it does not download them.

## Changes you have not committed

Select **Working tree changes** or **Staged changes** above the newest commit (see
[The commit graph](commit-graph.md)). **Changed files** then lists:

- for **Working tree changes**: the files you changed (**M**, **D**), new files Git does not
  track yet (**?**), and files with merge conflicts (**U**). Each new file is listed on its own,
  also inside new folders. If your repository sets `status.showUntrackedFiles` to `no`, new files
  are not listed.
- for **Staged changes**: the files you staged, ready for the next commit.

Choose a file to see its diff:

- a staged file shows what you staged: the last commit's version against the staged one;
- a changed file shows what you have not staged yet: the staged version (or the last commit's)
  against the file on disk, with line endings as Git would store them;
- a new file shows all its lines as added; a file with conflicts shows your side against the
  file with its conflict markers.

The list and the diff update when you save a file or come back to the window. To stage and
commit them, see [Committing](committing.md).
