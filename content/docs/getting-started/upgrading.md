# Upgrading & Uninstalling

How to move to a new release without losing your work, how to try pre-releases, and how to remove Wizard.

---

## Before you upgrade: back up your history

> **In v1.0.16 and earlier, upgrading does not carry over your chat history, memory or uploaded files.** They are stored inside the installed version's own folder. Saved connections are kept. A fix is planned for 1.0.17. Copying the folders as shown below brings the records and files back, although sessions opened in the older version are not listed again.

The backup holds your API keys (in `backend/.env`). Delete it once your history is back.

### Homebrew

Homebrew deletes the old folder during the upgrade, so back up **first**:

```bash
wizard stop
OLD="$(brew --prefix wizard)/libexec"
mkdir -p ~/wizard-backup
cp -R "$OLD/backend/data" "$OLD/backend/.env" "$OLD/workspace" ~/wizard-backup/
brew update && brew upgrade wizard
wizard init
NEW="$(brew --prefix wizard)/libexec"
cp ~/wizard-backup/.env "$NEW/backend/.env"
mkdir -p "$NEW/backend/data" "$NEW/workspace"
cp -R ~/wizard-backup/data/. "$NEW/backend/data/"
cp -R ~/wizard-backup/workspace/. "$NEW/workspace/"
wizard start
```

### Installer script (macOS and Linux)

The installer keeps the old folder, so copy **after** updating. Set `OLD_VERSION` to the version you are upgrading from:

```bash
OLD_VERSION=1.0.16
wizard update
wizard stop
cp -R ~/.wizard/Wizard-v$OLD_VERSION-*/backend/data/. ~/.wizard/current/backend/data/
cp -R ~/.wizard/Wizard-v$OLD_VERSION-*/workspace/. ~/.wizard/current/workspace/
wizard start
```

### Windows (installer or Scoop)

Run `wizard update` (or `scoop update wizard`), then `wizard stop`, and copy `backend\data` and `workspace` from the old version's folder into the new one. The old folder is under `%LOCALAPPDATA%\Wizard`, or `%USERPROFILE%\scoop\apps\wizard` for Scoop. Do not run `scoop cleanup` before copying.

### Docker Compose

Your data stays in the checkout. Nothing to back up. After pulling a new version, rebuild both images with `docker compose up --build -d`. If the release notes say so, also remove the old sandbox image (for example `docker image rm wizard-sandbox:standard`) so it is rebuilt.

---

## Upgrade commands

| Installed with | Upgrade |
|---|---|
| Homebrew | `brew update && brew upgrade wizard`, then `wizard init` |
| Installer script or PowerShell | `wizard update` (`wizard update --check` only reports) |
| Scoop | `scoop update wizard` |
| Docker Compose | `git pull`, then `docker compose up --build -d` |

`wizard update` never overwrites files a package manager owns. On a Homebrew or Scoop install it tells you the right command instead.

After any upgrade, **reload open browser tabs** so the workspace matches the new backend.

---

## Stable and pre-release channels

Releases are **stable** or **pre-release** (an alpha, beta or release candidate, tagged like `v1.0.14-beta.1`). You are on the stable channel unless you opt in, and a pre-release is never offered to anyone who has not.

| I want to | Do this |
|---|---|
| Try pre-releases on an existing install | `wizard channel pre-release`, then `wizard update` (or `wizard update --pre-release`) |
| Go back to stable | `wizard channel stable` |
| See which channel I am on | `wizard channel` |

`wizard update` never downgrades. If you switch to stable while running a pre-release that is newer, you stay on it until a stable release passes it. Homebrew and Scoop follow the stable channel only.

---

## Uninstalling

```bash
wizard uninstall            # removes the program and its PATH entries; keeps settings and keys
wizard uninstall --purge    # removes everything: program, settings, API keys, logs, Python environment
wizard delete               # removes only your data; keeps the program installed
```

Homebrew and Scoop installs are removed with `brew uninstall wizard` or `scoop uninstall wizard`. `wizard uninstall` prints the right one for your install.

---

## Where things live

| | macOS | Linux | Windows |
|---|---|---|---|
| Program | `~/.wizard` or the Homebrew keg | `~/.wizard` | `%LOCALAPPDATA%\Wizard` |
| Settings, keys, logs, Python environment | `~/Library/Application Support/Wizard` | `~/.config/wizard` (or `$XDG_CONFIG_HOME`) | `%APPDATA%\Wizard` |

`WIZARD_CONFIG_DIR` overrides the settings location.
