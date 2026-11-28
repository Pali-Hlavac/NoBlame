//! "Check out and reset local" through the real `git`: a local branch moved to its remote
//! branch only when it has nothing the remote branch lacks.
#![allow(clippy::unwrap_used, clippy::expect_used)]

mod support;

use std::fs;

use git_core::branch::{BranchError, checkout_reset_local};
use git_core::cli::Git;
use support::Fixture;
use tokio_util::sync::CancellationToken;

fn git() -> Git {
    Git::locate().expect("tests need git on PATH")
}

/// `main` with three commits, `origin/feature` at the newest, a local `feature` tracking it at
/// the first, and `main` checked out.
fn behind_remote() -> Fixture {
    let fixture = Fixture::new();
    fixture.git(&["config", "user.name", "Ada Lovelace"]);
    fixture.git(&["config", "user.email", "ada@example.com"]);
    fixture.git(&["config", "core.autocrlf", "false"]);
    for text in ["1\n", "2\n", "3\n"] {
        fs::write(fixture.path().join("a.txt"), text).unwrap();
        fixture.git(&["add", "a.txt"]);
        fixture.commit(text.trim());
    }
    let path = fixture.path().display().to_string();
    fixture.git(&["remote", "add", "origin", &path]);
    fixture.git(&["update-ref", "refs/remotes/origin/feature", "HEAD"]);
    fixture.git(&["branch", "feature", "HEAD~2"]);
    fixture.git(&["config", "branch.feature.remote", "origin"]);
    fixture.git(&["config", "branch.feature.merge", "refs/heads/feature"]);
    fixture
}

async fn reset(fixture: &Fixture) -> Result<u32, BranchError> {
    let cancel = CancellationToken::new();
    checkout_reset_local(
        &git(),
        &fixture.path(),
        "feature",
        "origin/feature",
        &cancel,
    )
    .await
    .map(|reset| reset.moved)
}

#[tokio::test]
async fn moves_a_branch_that_is_behind_and_checks_it_out() {
    let fixture = behind_remote();
    assert_eq!(reset(&fixture).await.unwrap(), 2);
    assert_eq!(fixture.git(&["branch", "--show-current"]), "feature");
    assert_eq!(
        fixture.git(&["rev-parse", "feature"]),
        fixture.git(&["rev-parse", "origin/feature"])
    );
    // The upstream stays as it was.
    assert_eq!(fixture.git(&["config", "branch.feature.remote"]), "origin");
    assert_eq!(
        fixture.git(&["config", "branch.feature.merge"]),
        "refs/heads/feature"
    );
    // Already there: nothing to move, still fine.
    assert_eq!(reset(&fixture).await.unwrap(), 0);
}

#[tokio::test]
async fn refuses_when_the_local_branch_has_commits_of_its_own() {
    let fixture = behind_remote();
    fixture.git(&["switch", "feature"]);
    fs::write(fixture.path().join("b.txt"), "local\n").unwrap();
    fixture.git(&["add", "b.txt"]);
    fixture.commit("local only");
    fixture.git(&["switch", "main"]);
    let before = fixture.git(&["rev-parse", "feature"]);

    let error = reset(&fixture).await.unwrap_err();
    assert!(
        matches!(error, BranchError::Diverged { ahead: 1, .. }),
        "{error:?}"
    );
    assert_eq!(fixture.git(&["rev-parse", "feature"]), before);
    assert_eq!(fixture.git(&["branch", "--show-current"]), "main");
}

#[tokio::test]
async fn moves_nothing_when_local_changes_are_in_the_way() {
    let fixture = behind_remote();
    let before = fixture.git(&["rev-parse", "feature"]);
    // main one commit back: a.txt differs from origin/feature's, so a change would be lost.
    fixture.git(&["reset", "--hard", "HEAD~1"]);
    fs::write(fixture.path().join("a.txt"), "edited\n").unwrap();

    let error = reset(&fixture).await.unwrap_err();
    assert!(
        matches!(&error, BranchError::Rejected { output } if output.contains("overwritten")),
        "{error:?}"
    );
    assert_eq!(fixture.git(&["rev-parse", "feature"]), before);
    assert_eq!(fixture.git(&["branch", "--show-current"]), "main");
}
