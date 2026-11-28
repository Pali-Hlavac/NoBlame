//! Tauri boundary for checking out, and for creating, renaming and deleting branches and tags
//! (the list is `list_refs`), and for their upstreams.

use std::sync::Arc;

use tauri::State;

use super::types::{
    BranchTrackingDto, CreateBranchRequestDto, CreateTagRequestDto, RefTargetDto,
    RenameBranchRequestDto, SetUpstreamRequestDto, UniqueCommitsDto, UpstreamDto,
};
use super::upstream;
use super::{follow, service};
use crate::error::CommandResult;
use crate::jobs::JobRegistry;
use crate::repository::{RepoId, RepoSessions};
use crate::settings::SettingsStore;

/// Checks out the local branch `name`; returns what git printed. git refuses when local
/// changes would be overwritten.
#[tauri::command]
#[specta::specta]
pub async fn checkout_branch(
    sessions: State<'_, RepoSessions>,
    registry: State<'_, Arc<JobRegistry>>,
    settings: State<'_, SettingsStore>,
    id: RepoId,
    name: String,
) -> CommandResult<String> {
    let output = service::checkout_branch(&sessions, id, name).await?;
    follow::after_checkout(&registry, &settings, &sessions, id);
    Ok(output)
}

/// "Check out and reset local": checks out the local branch `local` moved to the remote branch
/// `remote` (`origin/main`). Refuses, changing nothing, when `local` has commits `remote` lacks.
/// Returns how many commits the branch moved.
#[tauri::command]
#[specta::specta]
pub async fn checkout_reset_local(
    sessions: State<'_, RepoSessions>,
    registry: State<'_, Arc<JobRegistry>>,
    settings: State<'_, SettingsStore>,
    id: RepoId,
    local: String,
    remote: String,
) -> CommandResult<u32> {
    let moved = service::checkout_reset_local(&sessions, id, local, remote).await?;
    follow::after_checkout(&registry, &settings, &sessions, id);
    Ok(moved)
}

/// Checks out a commit without a branch (detached HEAD).
#[tauri::command]
#[specta::specta]
pub async fn checkout_commit(
    sessions: State<'_, RepoSessions>,
    registry: State<'_, Arc<JobRegistry>>,
    settings: State<'_, SettingsStore>,
    id: RepoId,
    commit: String,
) -> CommandResult<String> {
    let output = service::checkout_commit(&sessions, id, commit).await?;
    follow::after_checkout(&registry, &settings, &sessions, id);
    Ok(output)
}

/// Creates a branch, and checks it out when asked.
#[tauri::command]
#[specta::specta]
pub async fn create_branch(
    sessions: State<'_, RepoSessions>,
    registry: State<'_, Arc<JobRegistry>>,
    settings: State<'_, SettingsStore>,
    id: RepoId,
    request: CreateBranchRequestDto,
) -> CommandResult<String> {
    let checkout = request.checkout;
    let output = service::create(&sessions, id, request).await?;
    if checkout {
        follow::after_checkout(&registry, &settings, &sessions, id);
    }
    Ok(output)
}

/// Renames a branch, checked first to still point where the user saw it.
#[tauri::command]
#[specta::specta]
pub async fn rename_branch(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    request: RenameBranchRequestDto,
) -> CommandResult<String> {
    Ok(service::rename(&sessions, id, request).await?)
}

/// The commits only this branch or tag holds, for the confirmation before deleting it.
#[tauri::command]
#[specta::specta]
pub async fn get_unique_commits(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    reference: RefTargetDto,
) -> CommandResult<UniqueCommitsDto> {
    Ok(service::unique(&sessions, id, reference).await?)
}

/// Deletes a local branch (merged or not) or a tag, checked first to still point where the
/// user saw it.
#[tauri::command]
#[specta::specta]
pub async fn delete_ref(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    reference: RefTargetDto,
) -> CommandResult<String> {
    Ok(service::delete(&sessions, id, reference).await?)
}

/// Creates a tag: annotated with a message, lightweight without.
#[tauri::command]
#[specta::specta]
pub async fn create_tag(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    request: CreateTagRequestDto,
) -> CommandResult<String> {
    Ok(service::tag(&sessions, id, request).await?)
}

/// Every local branch with an upstream (without counting ahead and behind).
#[tauri::command]
#[specta::specta]
pub async fn get_upstreams(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
) -> CommandResult<Vec<UpstreamDto>> {
    Ok(upstream::list(&sessions, id).await?)
}

/// Ahead and behind for these branches (at most 256; pass the ones shown). Branches without
/// an upstream are left out.
#[tauri::command]
#[specta::specta]
pub async fn get_ahead_behind(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    branches: Vec<String>,
) -> CommandResult<Vec<BranchTrackingDto>> {
    Ok(upstream::counts(&sessions, id, branches).await?)
}

/// Sets the upstream of a local branch, or removes it.
#[tauri::command]
#[specta::specta]
pub async fn set_upstream(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    request: SetUpstreamRequestDto,
) -> CommandResult<String> {
    Ok(upstream::set(&sessions, id, request).await?)
}

/// Commits on `revision` that `not_in` lacks: what a force push of `not_in` over the remote
/// branch `revision` would take off it (for the confirmation).
#[tauri::command]
#[specta::specta]
pub async fn get_missing_commits(
    sessions: State<'_, RepoSessions>,
    id: RepoId,
    revision: String,
    not_in: String,
) -> CommandResult<UniqueCommitsDto> {
    Ok(upstream::missing(&sessions, id, revision, not_in).await?)
}
