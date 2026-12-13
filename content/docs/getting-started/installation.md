# Installation

Wizard runs on **macOS** (Apple Silicon and Intel), **Linux** (x86-64 and ARM64) and **Windows 10/11** (x86-64). Windows on ARM is not supported yet. The installers do not need administrator rights.

## Pick your platform

Each of these is one command. The first three put `wizard` on your PATH: open a new terminal (on Windows, a new PowerShell window), then run `wizard init` and `wizard start`.

- **macOS:** `brew install Wizard-AIA/wizard/wizard`
- **Windows** (PowerShell): `irm https://wizardw2.vercel.app/install.ps1 | iex`
- **Linux:** `curl -fsSL https://wizardw2.vercel.app/install.sh | sh`
- **Docker** (any system with Docker): `git clone https://github.com/Wizard-AIA/Wizard-w2.git && cd Wizard-w2 && docker compose up --build -d`, then open http://localhost:3000. No `wizard init` is needed.

Homebrew also works on Linux, the script also works on macOS, and Windows can use Scoop. Every channel is described below.

To see Wizard working before you install it, open the hosted [Cloud Mode web app](https://wizardw2-cloud.vercel.app) in your browser.

> **Upgrading an existing install?** In v1.0.16 and earlier, upgrading does not carry over chat history, memory or uploaded files. Read [Upgrading & uninstalling](upgrading.md) first.

---

## 1. Requirements

| Requirement | Needed for | Notes |
|---|---|---|
| **Python 3.12+** | Always | `wizard init` finds what you already have and offers to install it if it is missing (on Linux, through your package manager with `sudo`). |
| **Node.js 20+** and **pnpm** | Always | Same: found or installed by `wizard init`. |
| **uv** | Always | Same: found or installed by `wizard init`. |
| **Ollama** or **LM Studio** | Local models only | Not needed if you only use a cloud provider. |
| **Docker** | Optional | Needed only for `EXECUTION_BACKEND=docker` or the Docker Compose install. |

These are minimums: anything newer works. `wizard init` finds tools installed by nvm, fnm, Volta, Homebrew or your system package manager.

**Hardware.** No GPU is required. A 7B manager and a 7B worker get the full investigation with verification. They run on 16 GB of RAM with a model reload per step; about 24 GB keeps both loaded. A manager of 4B parameters or fewer fits smaller machines but runs a shorter loop without verification. See [Models & providers](/providers).

---

## 2. Installation Channels

The installers do not need administrator rights; on Linux, `wizard init` may ask for `sudo` if it installs a missing prerequisite through your package manager. Every channel installs the same release archive, and the installers check its SHA-256 against the release's `SHA256SUMS` before unpacking anything.

The requirements above are minimums. `wizard init` uses whatever Python, Node.js, `uv` and `pnpm` your machine already has (nvm, fnm, Volta, Homebrew and system installs are all found), and only offers to install what is missing, at the current release.

### Channel A: Homebrew (macOS & Linux)

```bash
brew install Wizard-AIA/wizard/wizard
wizard init
wizard start
```

Upgrade with `brew update && brew upgrade wizard`, then run `wizard init` again (your settings are kept). Uninstall with `brew uninstall wizard`. Homebrew owns those files, so `wizard update` and `wizard uninstall` point you at these commands instead of changing them.

---

### Channel B: Linux and macOS installer script

No Homebrew needed. It installs into `~/.wizard`, picks the archive for your CPU, verifies the checksum, and sets up your shell's PATH (zsh, bash, fish or plain `sh`):

```bash
curl -fsSL https://wizardw2.vercel.app/install.sh | sh
```

Options go after `sh -s --`:

```bash
curl -fsSL https://wizardw2.vercel.app/install.sh | sh -s -- --version 1.0.16 --no-modify-path
# --version X.Y.Z   --install-dir DIR   --no-modify-path   --force   --verbose
```

Open a new terminal (or run the `. ~/.wizard/env` line the installer prints) and both commands work from any directory:

```bash
wizard init
wizard start
```

Running the installer again is safe: it never duplicates the PATH entry, and it keeps your settings. `WIZARD_VERSION`, `WIZARD_INSTALL_DIR` and `WIZARD_NO_MODIFY_PATH` are the environment-variable forms of the options, and `WIZARD_RELEASE_BASE_URL` points the installer at an internal mirror.

---

### Channel C: Windows (PowerShell or Scoop)

#### Option 1: PowerShell 5.1 or 7+

```powershell
irm https://wizardw2.vercel.app/install.ps1 | iex
```

It installs into `%LOCALAPPDATA%\Wizard` and adds that to your user PATH (your existing `%VARIABLES%` entries are preserved). Open a new PowerShell window, then:

```powershell
wizard init
wizard start
```

With options:

```powershell
& ([scriptblock]::Create((irm https://wizardw2.vercel.app/install.ps1))) -Version 1.0.16 -NoModifyPath
```

Windows on ARM is not supported yet; the installer says so and exits with code 3 instead of downloading anything.

#### Option 2: Scoop

```powershell
scoop install https://github.com/Wizard-AIA/Wizard-w2/releases/latest/download/wizard.json
wizard init
wizard start
```

Upgrade with `scoop update wizard`.

---

### Channel D: Manual download

Take the archive for your platform (`Wizard-v<version>-<os>-<arch>.zip`) and `SHA256SUMS` from the [latest release](https://github.com/Wizard-AIA/Wizard-w2/releases/latest), check the archive against the checksum file, then extract it:

```bash
# Checks only the archive you downloaded; a mismatch prints FAILED and exits 1
sha256sum -c --ignore-missing SHA256SUMS        # Linux
shasum -a 256 -c --ignore-missing SHA256SUMS    # macOS

unzip Wizard-v1.0.16-darwin-arm64.zip
cd Wizard-v1.0.16-darwin-arm64
./cli/wizard init
./cli/wizard start
```

Then open **http://localhost:3000** in your browser. A manual install is not on your PATH and `wizard update` will not manage it; use Channel B if you want that.

---

### Channel E: Docker Compose

Runs the backend, the frontend and the sandbox as containers, with no Python or Node.js needed on the host:

```bash
# 1. Clone the repository
git clone https://github.com/Wizard-AIA/Wizard-w2.git
cd Wizard-w2

# 2. Launch container stack in detached mode
docker compose up --build -d
```

The stack publishes its ports on `127.0.0.1` only:
- **Workspace**: `http://localhost:3000`
- **API**: `http://localhost:8000`
- **Interactive API docs**: `http://localhost:8000/docs`

To serve it to other machines, set `API_KEY`, a narrow `CORS_ALLOW_ORIGINS` and use the `production` profile; see the [Security page](/security#deployment). The backend mounts the Docker socket, which is equivalent to root on the host.

#### Sandbox image tiers
Pick a smaller tier if disk space is tight; the agent is told which toolkit it has rather than writing code that fails to import:

```bash
# Core: Lightweight data manipulation (pandas, numpy, pyarrow, duckdb, polars, openpyxl)
SANDBOX_TIER=core docker compose up --build -d

# Standard (Default): Advanced statistics & machine learning (scikit-learn, scipy, statsmodels, seaborn)
SANDBOX_TIER=standard docker compose up --build -d

# Full: Specialized geospatial & survival analytics (lifelines, geopandas, shapely)
SANDBOX_TIER=full docker compose up --build -d
```

---

### Channel F: Building from source

For contributors. End users should use one of the installers above:

```bash
# 1. Clone the repository
git clone https://github.com/Wizard-AIA/Wizard-w2.git
cd Wizard-w2

# 2. Build the Go CLI (wizard.exe on Windows)
cd cli && go build -o wizard ./cmd/wizard && cd ..

# 3. Set up a provider and install dependencies
./cli/wizard init

# 4. Start the backend and the workspace
./cli/wizard start
```

---

## 3. Post-Installation Verification (`wizard doctor`)

`wizard doctor` checks the installation without changing anything: which install method owns the files, whether `wizard` on your PATH is the one you expect, the platform, the config directory, and each prerequisite, with a fix for every problem it finds. It works before `wizard init` has ever run.

```bash
wizard --version    # wizard CLI v1.0.16, backend API compat v4.0.0
wizard doctor
```

**Sample output** (your paths and versions will differ):

```log
Wizard 1.0.16  -  installation diagnostics

Diagnostics
----------------------------------------------------------------
  [ OK ]  Wizard CLI          v1.0.16, backend API compat v4.0.0
  [ OK ]  Platform            darwin-arm64
  [ OK ]  Installation        release installer  (/Users/you/.wizard/bin/wizard)
  [ OK ]  On PATH             `wizard` runs from any directory
  [ OK ]  Wizard files        /Users/you/.wizard/Wizard-v1.0.16-darwin-arm64
  [ OK ]  Config directory    /Users/you/Library/Application Support/Wizard
  [ OK ]  Python              3.14  /usr/local/bin/python3.14
  [ OK ]  Node.js             22.11  /usr/local/bin/node
  [ OK ]  uv                  0.12  /opt/homebrew/bin/uv
  [ OK ]  pnpm                10.2  /opt/homebrew/bin/pnpm
  [WARN]  Configuration       backend/.env not created yet
     -> Run `wizard init` to configure a provider.

10 passed  |  1 warning  |  0 failed
```

`wizard doctor --json` prints the same report for scripts. Exit codes: `0` healthy, `1` failure, `2` usage error, `3` a prerequisite is missing or the installation is broken, `4` a network error. For the running service, use `wizard status`.

## Updating and uninstalling

Back up your history before upgrading from v1.0.16 or earlier. The full steps for each install method are in [Upgrading & uninstalling](upgrading.md).

```bash
wizard update --check    # is a newer release available?
wizard update            # installer installs; keeps your settings and the previous package
wizard uninstall         # removes the program and its PATH entries, keeps your data
wizard uninstall --purge # removes everything: settings, API keys, logs, the Python environment
```

`wizard update` sends `GITHUB_TOKEN` or `GH_TOKEN` to `api.github.com` if you have one set, which avoids GitHub's anonymous rate limit on shared networks. Behind a proxy, `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` are honoured by the installers, the updater and model lookups.

---

## 4. Platform notes

### macOS: OpenMP for tree models
On the host backend (`EXECUTION_BACKEND=host`), training tree-based models such as `xgboost` or `lightgbm` needs Apple's OpenMP library:

```bash
brew install libomp
```

### Linux: Landlock
The Linux host sandbox uses Landlock, which needs Linux 5.13 or newer with Landlock enabled, plus a seccomp filter. Check whether Landlock is active:

```bash
cat /sys/kernel/security/lsm | grep -o landlock || echo "Landlock is not active on this kernel"
```

Wizard reports what it can enforce on your machine on the **Settings** page, where **Run Security Self-Test** tests each boundary. With `HOST_SANDBOX=require`, it refuses to run code when files or network cannot be contained.

### Keeping everything on the machine
1. Set `DATA_MODE=local-only` in `backend/.env`, or run `wizard init --data-mode local-only`.
2. Pull local models into Ollama or LM Studio, for example `ollama pull qwen2.5:7b` and `ollama pull qwen2.5-coder:7b`.
3. In `local-only` mode no model call leaves the machine, cloud providers (including a custom gateway) are refused, and tools that reach the network, such as web search, are unavailable. Downloads you start yourself, such as models, packages and skills, still use the network.

Installing on a machine with no internet access at all is not covered by these instructions yet.
