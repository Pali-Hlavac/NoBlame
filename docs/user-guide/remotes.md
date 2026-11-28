# Fetching, pulling and pushing

A remote is a copy of the repository somewhere else, such as on GitHub (usually called
`origin`).

- **Fetching** downloads what is new there: new commits, branches and tags. It does not change
  your branches or your files; your branches show how far behind they are (see
  [Branches and tags](branches.md#upstreams)).
- **Pulling** fetches and then brings the new commits into your current branch.
- **Pushing** sends your commits to the remote.

## How to fetch

- In the toolbar, open the menu next to **Pull** (▾) and choose:
  - **Fetch**: from the remote of your current branch (usually `origin`);
  - **Fetch all remotes**: from every remote, one after the other;
  - **Fetch and prune**: also removes the remote branches that were deleted on the remote.
- Or press the command palette key and type "fetch".
- In the Repositories module, a repository's **…** menu has **Fetch**, even for repositories
  that are not open.

## Pulling

**Pull** (in the toolbar) fetches and then brings the new commits into your current branch.
If you and others both made commits, Git joins them the way your settings say. The menu next
to Pull lets you choose for once:

- **Pull (merge)**: adds a merge commit that joins both;
- **Pull (rebase)**: puts your new commits on top of theirs;
- **Pull (fast-forward only)**: only when you have no commits of your own; otherwise it stops.

If Git cannot pull (for example because of uncommitted changes, or conflicting changes in the
same lines), the message says why and what to do next.

## Pushing

**Push** sends the commits of your current branch to its remote. If the branch has never been
pushed, NoBlame asks where to: the remote, the name there, and whether to remember it as the
branch's upstream (so the next Push goes there directly).

**Push…** (in Push's menu, or on any branch in the Branches list) shows these choices every
time, and also:

- **Also push annotated tags on these commits**;
- **Force: replace the branch there**: for when you rewrote commits you had already pushed.
  NoBlame first lists the commits on the remote that would disappear from the branch. If
  someone pushed something new since your last fetch, nothing is replaced, so you cannot
  remove their work by accident.

On a tag, **Push…** sends the tag. **Delete on the remote…** (on a remote branch such as
`origin/feature`) or **Delete on a remote…** (on a tag) removes it on the remote for everyone,
after asking.

## Adding, changing and removing remotes

Open the menu next to **Pull** (▾) and choose **Remotes…** (or click the cloud button at the top
of the Branches module, or type "remotes" in the command palette). The window lists your
remotes on the left, with their address and how many of their branches you have; the arrows
next to one fetch it. Click a remote to see its settings on the right.

- **Add remote…**: give it a name (`origin` for the main one, `upstream` for the project you
  forked from) and its address, the same you would give `git clone`. Leave **Fetch its
  branches now** ticked to download its branches straight away. Forked a project? Click **Add
  the original as upstream**: NoBlame names it `upstream` and, with **Keep pushing to origin**,
  your pushes still go to your fork while you pull the original's changes.
- **General**: its **Name** (renaming also renames its branches here, and your branches keep
  tracking it), its **URL**, and **Push URLs** for when you push somewhere else than you fetch
  from. Add several push URLs to send every push to all of them, for example to keep a mirror
  up to date. **Default branch** is the branch the remote's name alone stands for.
- Under the URL: **Test connection** checks that the server answers and accepts your
  credentials, without downloading anything; if it fails, NoBlame says what to check first.
  **Use SSH** / **Use HTTPS** switch the address for GitHub, GitLab, Bitbucket and Azure DevOps,
  and **Open in browser** opens the repository's page. **Ask the server** (next to Default
  branch) sets the default branch to the server's.
- If a password is written into the address, NoBlame offers to move it to Git's credential
  helper, which keeps it safer than the plain text of `.git/config`. If you move a remote to
  another server, NoBlame lists the proxy and certificate settings that were for the old server
  and offers to move them along.
- **Connection**: for an https address, the proxy (or none for this remote), checking the
  server's certificate (turning it off is risky, NoBlame says why), your company's certificate
  file, the Windows certificate store, client certificates, extra headers, and limits for slow
  connections. **SSH key** chooses the private key NoBlame uses for this remote: handy when you
  have one key for work and one for your own projects. Only NoBlame uses it; in a terminal, set
  it up in `~/.ssh/config`.
- **Credentials**: for an https address, which programs keep your sign-in (Git Credential
  Manager, your system's password store, …) and where they are set up. NoBlame warns when there
  is none, or when one keeps passwords in a file anyone can read. **Sign in** connects once so
  the helper can ask and remember; **Forget the saved sign-in…** makes it forget, for example to
  switch to another account. You can also set the user name for the server, a separate sign-in
  for each repository on it and, for Azure DevOps, the account to use for the organization and
  whether to sign in with your Microsoft account or a personal access token.
- **LFS** (only in repositories that use Git LFS): where this remote keeps the contents of large
  files, if not where Git LFS would look, and whether pushing first checks that nobody else has
  locked the files you push.
- **Fetch**: whether fetching brings every branch or only the ones you name (patterns like
  `release/*` work too: fewer branches fetch faster in big repositories), which tags come along,
  and whether branches and tags deleted on the server are removed here. Removing tags also
  deletes tags you made and did not push, so NoBlame warns about it. **Leave out of Fetch all**
  keeps a remote you rarely use out of **Fetch all remotes**.
- **Push**: make this remote the one pushing goes to by default (for example the fork you push
  to, while you pull from the original), **Mirror** (every push makes the remote an exact copy of
  this repository; NoBlame asks first, because it deletes and overwrites there), and the
  repository's own push options, which apply to every remote.
- **Branches**: your branches that follow this remote. Change which of its branches each one
  follows (its upstream), or stop following; where it pushes, if not to the usual remote; and
  whether pulling merges or rebases it. **Track** makes another of your branches follow this
  remote. Below, how pulling works for every branch of the repository.
- **Advanced**: every setting git keeps for this remote, as git names them. You can change,
  add or remove values; settings that come from your user settings are shown with the file they
  are in. Address rewrites (`insteadOf`) are listed too.
- **Remove…** (at the bottom of General) removes the remote. NoBlame first says what goes: its
  branches in this repository, and which of your branches stop tracking it. Nothing changes on
  the server.

**Search** (Ctrl+F) finds a setting in any tab by its name, what it does or its Git name
(`tagOpt`, `sslVerify`). Tabs show how many settings match; Enter goes to the next one, Esc
clears the search.

Nothing changes while you edit. The bottom says how many changes are waiting; **Review and
save…** shows the Git commands that will run, and **Save** runs them. If one of them fails,
NoBlame puts back what the others changed, so a remote is never left half changed. Leaving a
remote with changes not saved asks first.

Passwords written into addresses (`https://name:password@host/…`) show as `***`. Leave the `***`
as it is and the password is kept when you save.

## Cloning a repository

Click **Clone repository…** on the Welcome tab or at the top of the Repositories module (or
type "clone" in the command palette):

1. Paste the repository's address into **URL**.
2. **Into** is the folder that will hold it; **Folder name** is filled in from the address.
   Below them NoBlame shows the full path it will create.
3. Change the options if you like:
   - **Branch**: check out another branch than the default one;
   - **Download: File contents when needed**: a much smaller download for big repositories;
     Git fetches a file's contents when you first need them;
   - **Only the newest commits**: just the last few commits instead of the whole history;
   - **Only that branch**: leave out the other branches;
   - **Submodules too**: also clone the repositories it includes (on by default);
   - **Open it when done**.
4. Click **Clone**. It runs in the background like a fetch; **Cancel** stops it and removes the
   half-finished folder. When it is done the repository opens in a new tab.

The folder must be new or empty; NoBlame tells you before starting if it is not.

## In the Repositories module

You can pull and push repositories without opening them:

- A repository's **…** menu has **Pull** and **Push**. Pull works like the toolbar's Pull;
  Push sends the current branch to its upstream. If the branch has none yet, NoBlame says so:
  open the repository and use **Push…** once to choose where.
- A repository's **…** menu also has **Fetch**.
- A group's **…** menu has **Pull all**, **Fetch all** and **Push all**: every repository in the
  group at once. Pull all always merges. When all of them have finished, one message sums it up, for
  example "Pull all in Work: 3 done, 1 failed", with the failed ones first and what to do about
  them.
- To have buttons for these on the rows themselves, choose them in **Settings → Repositories →
  Quick buttons**: Pull, Fetch and Push on repositories, Pull all, Fetch all and Push all on
  groups. They appear when you point at a row, and show a spinning circle while the pull, fetch
  or push runs.
- The **Pull** and **Push** buttons at the top of the window also spin while a pull, fetch or
  push runs for the repository you are looking at. Switch to another repository and its buttons
  show its own state, so you can pull several repositories at the same time.

## While it runs

You can keep working. As soon as you choose Fetch, Pull, Push or Clone, a message in the corner
says it started; it shows how far Git got, has a **Cancel** button, and then tells you how it
ended. A thin line along the bottom of the window moves while anything runs. The status bar
at the bottom also shows what is running and how far it got. Click it to see all recent jobs:

- **Cancel** stops it completely.
- **Log** shows everything Git printed.
- **Copy command** copies the Git command, so you can run it yourself in a terminal.
- **Output window** shows Git's output in a window of its own.

When a job fails, the **Jobs** entry in the status bar turns red ("Jobs: 1 failed"). It goes
back to normal once you have opened the list.

When it ends, the message tells you what changed, or why it failed and what to do. For **Pull
all** and **Push all** there is one message for the whole group, counting the repositories as
they finish.

### Watching Git's output

If you like to see what Git prints, as in a terminal, switch on **Settings → Fetch, pull and
push → Show git's output in a window while they run**. From then on a **Git output** window
opens at the top right whenever a fetch, pull or push starts. You can keep working while it
is open. It shows the command, everything Git prints and how far it got, and at the end
whether it worked.

- **Cancel** stops Git, **Copy output** copies everything, **×** (or Escape) closes the window;
  closing it does not stop anything.
- When you start several at once (Pull all), choose which one to watch in the list at the top.
- With **Close when they succeed** ticked, the window closes by itself when everything went
  well, and stays open when something failed.

## Passwords and keys

If Git already remembers your login (for example with Git Credential Manager, the keychain or
an SSH agent), nothing changes: fetching just works.

Otherwise NoBlame asks, in a small window:

- your **user name** and **password** (for GitHub and similar sites, a personal access token
  is the password);
- the **passphrase** of your SSH key;
- whether to **trust a server** NoBlame has not connected to before. Compare the fingerprint
  with the one the server's owner publishes, then choose **Trust and connect**.

NoBlame passes what you type to Git and does not keep it. Git may save it with your credential
manager, so you are not asked again. **Cancel** stops what was running.

## If it fails

The message shows what Git said. Common reasons:

- a wrong password or token, or the login was cancelled;
- there is no network, or the remote's address is wrong.
