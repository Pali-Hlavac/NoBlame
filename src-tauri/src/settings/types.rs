//! Settings data model shared with the frontend.

use serde::{Deserialize, Serialize};
use specta::Type;

pub use super::commit::CommitSettings;
pub use super::diff::DiffSettings;
pub use super::graph::GraphSettings;
pub use super::submodules::SubmoduleSettings;
pub use super::task_windows::TaskWindowSettings;
pub use super::updates::UpdateSettings;

/// Which color scheme the UI uses.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase")]
pub enum ThemePreference {
    /// Follow the operating system setting.
    #[default]
    System,
    /// Always light.
    Light,
    /// Always dark.
    Dark,
}

/// Which of the app's icons the windows show (Settings → Appearance). Saved settings from
/// before the names changed say `golden` and `noBackground`; they still load.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase")]
pub enum AppIcon {
    /// The finch on a cream background, the installed program's icon.
    #[default]
    #[serde(alias = "golden")]
    Cream,
    /// The finch on a blue and violet background.
    Vibrant,
    /// The finch alone, without a background (not on macOS, where it shows as cream).
    #[serde(alias = "noBackground")]
    Free,
}

/// All persisted user preferences. Unknown fields are ignored and missing fields
/// fall back to defaults, so older and newer app versions can share the file.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    /// Color scheme of every window.
    pub theme: ThemePreference,
    /// The icon of the app's windows (taskbar, Alt+Tab, title bar).
    pub app_icon: AppIcon,
    /// Commit graph.
    pub graph: GraphSettings,
    /// Repositories module.
    pub repositories: RepositoriesSettings,
    /// The diff tab.
    pub diff: DiffSettings,
    /// Branches module.
    pub branches: BranchesSettings,
    /// Commit module.
    pub commit: CommitSettings,
    /// Background jobs (fetch, pull, push).
    pub jobs: JobsSettings,
    /// How submodules follow the repository (fetch, pull, checkout).
    pub submodules: SubmoduleSettings,
    /// Task windows (`noblame commit <path>`): closing once their action succeeded.
    pub task_windows: TaskWindowSettings,
    /// Looking for new releases (builds that update themselves).
    pub updates: UpdateSettings,
    /// User scripts: git command lines with placeholders, run on a commit from its menu.
    pub scripts: Vec<UserScript>,
    /// Keyboard shortcuts the user changed (Settings → Keyboard shortcuts); the others keep
    /// the app's keys (`src/shared/lib/keybindings.ts`).
    pub keybindings: Vec<KeybindingOverride>,
}

/// A keyboard shortcut given other keys than the app's.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase", default)]
pub struct KeybindingOverride {
    /// The shortcut's id (`history.find`); ids the app does not know are kept but unused.
    pub id: String,
    /// Its keys as a combo (`mod+shift+f`); empty for no shortcut.
    pub keys: String,
}

/// A user script (Settings → Scripts).
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase", default)]
pub struct UserScript {
    /// Its name in the menu; unique.
    pub name: String,
    /// git's arguments, with placeholders (`log --oneline {sha}`); see `git_core::script`.
    pub command: String,
}

/// Background job preferences.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase", default)]
pub struct JobsSettings {
    /// Open the Git output window, streaming git's output, whenever a job starts. Off by
    /// default: jobs run in the background and keep their output in their log.
    pub show_output_window: bool,
    /// Close the Git output window by itself once its jobs all succeeded.
    pub close_output_on_success: bool,
}

impl Default for JobsSettings {
    fn default() -> Self {
        Self {
            show_output_window: false,
            close_output_on_success: true,
        }
    }
}

/// Branches module preferences.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase", default)]
pub struct BranchesSettings {
    /// Order of the branches and tags in each section.
    pub sort: BranchSort,
}

/// How the Branches module orders the refs of a section.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase")]
pub enum BranchSort {
    /// Alphabetically.
    #[default]
    Name,
    /// Newest commit first.
    LastCommit,
}

/// Repositories module preferences.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase", default)]
pub struct RepositoriesSettings {
    /// Each repository row has a "…" button with its actions.
    pub show_actions_menu: bool,
    /// Each repository shows how many files are new, changed and deleted but not committed
    /// (closed repositories run `git status` for it, so it is off by default).
    pub show_change_counts: bool,
    /// Quick buttons shown on repository and group rows (on hover or focus); none by default.
    pub buttons: Vec<RepositoryButton>,
    /// Order of the module's sections, top to bottom (the UI adds any that are missing).
    pub sections: Vec<RepositoriesSection>,
    /// Sections shown folded.
    pub collapsed_sections: Vec<RepositoriesSection>,
}

impl Default for RepositoriesSettings {
    fn default() -> Self {
        Self {
            show_actions_menu: true,
            show_change_counts: false,
            buttons: Vec::new(),
            sections: vec![
                RepositoriesSection::Open,
                RepositoriesSection::Groups,
                RepositoriesSection::Recent,
            ],
            collapsed_sections: Vec::new(),
        }
    }
}

/// A quick button on the rows of the Repositories module.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase")]
pub enum RepositoryButton {
    /// Pull on each repository.
    Pull,
    /// Fetch (the default remote) on each repository.
    Fetch,
    /// Push (the current branch to its upstream) on each repository.
    Push,
    /// Pull all on each group.
    PullAll,
    /// Fetch all on each group.
    FetchAll,
    /// Push all on each group.
    PushAll,
}

/// A section of the Repositories module.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase")]
pub enum RepositoriesSection {
    /// Open repositories with their submodules.
    Open,
    /// The user's repository groups.
    Groups,
    /// Recently opened repositories that are not open.
    Recent,
}

#[cfg(test)]
mod tests {
    #![allow(clippy::unwrap_used)]
    use super::*;

    #[test]
    fn older_files_get_the_new_defaults() {
        let settings: Settings = serde_json::from_str(r#"{ "theme": "dark" }"#).unwrap();
        assert_eq!(settings.theme, ThemePreference::Dark);
        assert_eq!(settings.graph, GraphSettings::default());
        assert!(settings.repositories.show_actions_menu);
        assert_eq!(settings.diff, DiffSettings::default());
        assert_eq!(settings.diff.context_lines, 3);
        assert_eq!(settings.branches.sort, BranchSort::Name);
        assert!(!settings.jobs.show_output_window);
        assert!(settings.jobs.close_output_on_success);
    }

    #[test]
    fn icons_saved_under_their_old_names_still_load() {
        let icon = |json: &str| serde_json::from_str::<Settings>(json).unwrap().app_icon;
        assert_eq!(icon(r#"{ "appIcon": "golden" }"#), AppIcon::Cream);
        assert_eq!(icon(r#"{ "appIcon": "noBackground" }"#), AppIcon::Free);
        assert_eq!(icon(r#"{ "appIcon": "free" }"#), AppIcon::Free);
        assert_eq!(icon("{}"), AppIcon::Cream);
    }

    #[test]
    fn a_partial_group_keeps_its_other_defaults() {
        let settings: Settings = serde_json::from_str(
            r#"{ "graph": {}, "repositories": { "showActionsMenu": false } }"#,
        )
        .unwrap();
        assert!(settings.graph.highlight_selection);
        assert!(!settings.repositories.show_actions_menu);
        assert_eq!(
            settings.repositories.sections,
            RepositoriesSettings::default().sections
        );
        assert!(settings.repositories.collapsed_sections.is_empty());
        assert!(settings.repositories.buttons.is_empty());
    }
}
