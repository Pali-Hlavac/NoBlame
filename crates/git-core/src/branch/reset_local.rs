//! "Check out and reset local": checks out a local branch moved to its remote branch, only
//! when nothing is lost (the local branch has no commit the remote branch lacks).

use std::path::Path;

use tokio_util::sync::CancellationToken;

use super::{BranchError, RefNamespace, accepted, validate_name};
use crate::cli::Git;

/// What a reset of a local branch to its remote branch did.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LocalReset {
    /// Commits the local branch moved forward (0: it was already there).
    pub moved: u32,
    /// What git printed.
    pub output: String,
}

/// Checks out the local branch `local` moved to the remote branch `remote` (`origin/main`).
/// Refuses, changing nothing, when `local` has commits `remote` does not
/// ([`BranchError::Diverged`]): those need a merge or a rebase. Local changes are kept; git
/// refuses as for any checkout when they would be overwritten, and then nothing moves either.
pub async fn checkout_reset_local(
    git: &Git,
    work_dir: &Path,
    local: &str,
    remote: &str,
    cancel: &CancellationToken,
) -> Result<LocalReset, BranchError> {
    validate_name(RefNamespace::Branch, local)?;
    let local_ref = format!("refs/heads/{local}");
    let remote_ref = format!("refs/remotes/{remote}");
    let counted = git
        .command()
        .current_dir(work_dir)
        .read_only()
        .args(["rev-list", "--left-right", "--count"])
        .revision(&format!("{local_ref}...{remote_ref}"))?
        .output(cancel)
        .await?;
    let (ahead, behind) = left_right(&accepted(&counted)?)?;
    if ahead > 0 {
        return Err(BranchError::Diverged {
            branch: local.to_owned(),
            remote: remote.to_owned(),
            ahead,
        });
    }
    // `--no-track` leaves the branch's upstream setting as it is.
    let command = git
        .command()
        .current_dir(work_dir)
        .args(["switch", "--no-track"])
        .option("--force-create", local)
        .revision(&remote_ref)?;
    let output = accepted(&command.output(cancel).await?)?;
    Ok(LocalReset {
        moved: behind,
        output,
    })
}

/// `git rev-list --left-right --count` output: `<left>\t<right>`.
fn left_right(text: &str) -> Result<(u32, u32), BranchError> {
    let mut parts = text.split_whitespace().map(str::parse::<u32>);
    match (parts.next(), parts.next(), parts.next()) {
        (Some(Ok(left)), Some(Ok(right)), None) => Ok((left, right)),
        _ => Err(BranchError::Parse(text.to_owned())),
    }
}

#[cfg(test)]
mod tests {
    use super::left_right;

    #[test]
    fn reads_left_and_right_counts() {
        assert_eq!(left_right("0\t3").unwrap(), (0, 3));
        assert!(left_right("3").is_err());
        assert!(left_right("a\tb").is_err());
    }
}
