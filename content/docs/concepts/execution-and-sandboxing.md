# Execution & Sandboxing

Wizard runs code that a model wrote, so it treats that code as untrusted. Every run passes a static code guard, then runs either in an OS-contained subprocess (the default) or in a per-session container, inside a workspace scoped to its session. What each platform can enforce differs, and Wizard reports it rather than assuming it. For a summary, see the [Security page](/security).

---

## 1. Multi-Tier Security Hierarchy

Every line of Python code authored by Wizard passes through two independent security boundaries before reaching a CPU:

```diagram
┌──────────────────────────────────────────────────────────────┐
│  Layer 1: CodeGuard AST Static Analyzer (Pre-Execution)      │
│  - Parses Python AST to block 31 modules, 11 builtins, & dunders│
│  - Rejects path traversals outside the session workspace     │
└──────────────────────────────┬───────────────────────────────┘
                               │ Code passes static policy
                               ▼
┌──────────────────────────────────────────────────────────────┐
│  Layer 2: OS Kernel / Container Sandboxing (Runtime)         │
│  - macOS: Apple Seatbelt (SBPL) deny-all profile             │
│  - Linux: Landlock LSM + Seccomp-BPF socket denial           │
│  - Windows: Job Object limits + Low-Integrity token          │
│  - Docker: Ephemeral container, capabilities dropped         │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│  Layer 3: Ephemeral Workspace Isolation                      │
│  - Isolated socket communication on 127.0.0.1 loopback       │
│  - Ephemeral disk mounts cleared on session deletion         │
└──────────────────────────────────────────────────────────────┘
```

---

## 2. Layer 1: CodeGuard AST Security Specification

Before code reaches an interpreter, CodeGuard constructs the Abstract Syntax Tree (AST) using Python's `ast` parser. CodeGuard does not rely on fragile regular expressions; it inspects syntactic nodes:

### Prohibited Language Constructs:

| Category | Count | Blocked Identifiers |
|---|:---:|---|
| **Banned Modules** | 31 | `os`, `sys`, `subprocess`, `shutil`, `signal`, `socket`, `http`, `urllib`, `requests`, `httpx`, `aiohttp`, `ftplib`, `smtplib`, `telnetlib`, `xmlrpc`, `ctypes`, `importlib`, `runpy`, `code`, `codeop`, `compileall`, `py_compile`, `ensurepip`, `venv`, `pip`, `setuptools`, `distutils`, `site`, `sysconfig`, `gc`, `inspect` |
| **Banned Builtin Calls** | 11 | `eval`, `exec`, `compile`, `__import__`, `globals`, `locals`, `vars`, `breakpoint`, `memoryview`, `exit`, `quit` |
| **Banned Dunder Attributes** | 22 | `__subclasses__`, `__bases__`, `__base__`, `__mro__`, `__globals__`, `__code__`, `__closure__`, `__builtins__`, `__loader__`, `__reduce__`, `__reduce_ex__`, `__self__`, `__dict__`, `__func__`, `__wrapped__`, `__getattribute__`, `__init_subclass__`, `system`, `popen`, `spawn`, `fork`, `kill` |
| **Filesystem Path Escapes** | — | Absolute paths outside session directory, `../` directory traversals, `/etc/passwd`, `/proc/self`, Windows drive root escapes. |

### Syntax Error Self-Correction Loop
If generated code contains a syntax anomaly (e.g. unclosed parenthesis), CodeGuard marks the verdict as `retryable_error: true`. The orchestrator feeds the parser error back to the Worker LLM to regenerate valid code without treating syntax errors as malicious security violations.

---

## 3. Layer 2: Runtime Execution Backends

Selected via `EXECUTION_BACKEND` in `backend/.env`:

### 1. Host Execution Backend (`EXECUTION_BACKEND=host`) — *Default*
Spawns an isolated Python subprocess daemon per session over a loopback socket. Operating system containment is governed by `HOST_SANDBOX`:
- `off`: Spawns standard subprocess with no OS policy applied (development only).
- `best-effort` *(Default)*: Applies all kernel security capabilities supported by the host.
- `require`: Refuses to run code unless the kernel enforces file and network isolation.

If the runtime cannot start, in any of these modes, the code is refused with the reason.

#### Platform-Specific Isolation Mechanisms:
- **macOS (Apple Seatbelt)**: Applies an SBPL sandbox profile denying unauthorized file writes, network sockets, and Mach service lookups.
- **Linux (Landlock & Seccomp-BPF)**: Landlock seals the filesystem to the workspace directory only; Seccomp-BPF intercepts `socket()` syscalls, immediately denying `AF_INET`, `AF_INET6`, and `AF_PACKET` socket creation.
- **Windows (Job Objects & Integrity Levels)**: Encloses the process in a Windows Job Object with strict RAM and process count quotas, setting the child process to Low Integrity Level. **Outbound network is not enforced on Windows**, and the Settings page says so. Use the Docker backend with `SANDBOX_NETWORK_DISABLED=true` if you need it cut.

---

### 2. Containerized Docker Backend (`EXECUTION_BACKEND=docker`)
Spawns a dedicated Docker micro-container per session with full cgroups isolation:
- **Dropped privileges**: `cap_drop=["ALL"]` and `no-new-privileges`. The process is root inside the container and the container filesystem is writable.
- **Only the session workspace is mounted**, and a configuration that would mount the Docker socket is refused.
- **Memory ceiling** (`SANDBOX_MEM_LIMIT`, default `2g`) and **process limit** (`SANDBOX_PIDS_LIMIT`, default `256`).
- **Network**: set `SANDBOX_NETWORK_DISABLED=true` to cut it. It is on by default.
- **Optional gVisor** through `SANDBOX_DOCKER_RUNTIME=runsc`.

> If Docker is unreachable, code is refused with the reason. Wizard does not switch to another backend on its own.

---

### 3. In-Process Mode (`EXECUTION_BACKEND=inprocess`)
Executes code inside the API process with no boundary. It is for tests, and is only used when you set it yourself.

---

## 4. Live Sandbox Self-Testing (`/api/sandbox/selftest`)

Wizard provides automated verification endpoints to test kernel sandbox enforcement on demand:

```bash
curl -s http://127.0.0.1:8000/api/sandbox/selftest | jq
```

**Diagnostic Response Schema:**
```json
{
  "backend": "host",
  "filesystem_isolation": {
    "status": "blocked",
    "details": "Access to /etc/shadow rejected by Landlock LSM"
  },
  "network_isolation": {
    "status": "blocked",
    "details": "Socket creation rejected by Seccomp-BPF filter"
  },
  "memory_limit_enforced": true,
  "hardware_concurrency_ceiling": 4
}
```

---

## 5. User Consent & Dynamic Workspace Widening

When an analytical task requires reading or writing files in an external directory (e.g. `/Users/data/export.parquet`), Wizard triggers an interactive **Consent Gate** in the web UI.

When approved, Wizard dynamically widens `allowed_roots` in the CodeGuard scanner and reinitializes the OS sandbox profile to include the designated path without granting broad filesystem access.
