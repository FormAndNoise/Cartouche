<div align="center">

<img src="brand/cartouche_social_preview.png" alt="Cartouche Social Preview Banner" width="100%" />

# Cartouche

### Local workspace to stage, audition, and lock artwork into ordered deliverable grids.

By **Aarik Wells · [Form & Noise](https://github.com/FormAndNoise)**

[![GitHub Release](https://img.shields.io/github/v/release/FormAndNoise/Cartouche?style=flat-square&color=3F6E8C&logo=github)](https://github.com/FormAndNoise/Cartouche/releases/tag/v0.1.0)
[![Tauri 2](https://img.shields.io/badge/Tauri-2.x-3F6E8C?style=flat-square&logo=tauri&logoColor=white)](https://tauri.app)
[![React 19](https://img.shields.io/badge/React-19.x-6FA0BE?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Rust](https://img.shields.io/badge/Rust-2021-0B0B0B?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org)
[![SQLite](https://img.shields.io/badge/SQLite-WAL-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://sqlite.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-D45500.svg?style=flat-square)](LICENSE)

</div>

---

## What It Does

Cartouche is a local-first desktop application for artists, game designers, and printmakers managing fixed-count deliverable series—such as a 78-card tarot deck, a 120-card game expansion, an icon set, or a storyboard sequence.

Instead of tracking variations across nested folders and spreadsheets, you define a fixed socket grid, attach multiple artwork candidates to each slot, attach CSV metadata, audition candidates side-by-side, and lock winning artwork in place while keeping non-winning options archived inside the slot.

<div align="center">
  <img src="brand/cartouche_workspace.png" alt="Cartouche desktop workspace with fixed socket grid, lock states, and ComfyUI generator panel" width="95%" />
  <br /><br />
  <img src="brand/cartouche_workflow_demo.gif" alt="Animated walkthrough of importing two artwork candidates, opening the side-by-side comparison lightbox, selecting a winner, and locking the socket" width="95%" />
  <br />
  <em>Workflow walkthrough: open socket → attach two candidates → compare side-by-side → select winner → lock socket.</em>
</div>

## What Works Today

- **Published `v0.1.0` installers**: Pre-built binaries for Windows, macOS (Apple Silicon), and Linux are live on [GitHub Releases](https://github.com/FormAndNoise/Cartouche/releases/tag/v0.1.0).
- **Fixed-socket workspace**: Create projects with custom slot counts, filter by completion status (`not_started`, `in_progress`, `needs_review`, `done`), medium, or tags, and organize cross-dimensional groups in the planning scratchpad and counterpart matrix.
- **Non-destructive auditioning and locking**: Attach multiple candidate images per socket, select a winner, lock the socket against accidental changes, and unlock with confirmation.
- **Portable offline project folders**: Each project lives in a self-contained `.tarot/` folder containing an embedded WAL-mode SQLite database (`project.sqlite`), SHA-256 content-addressed assets, and cached WebP previews. Export and import `.crtch` bundles with automated asset repair scans.
- **Batch CSV import**: Map titles, notes, classifications, and metadata directly to grid sockets.
- **Local ComfyUI bridge**: Queue single-card or batch renders against a local ComfyUI instance (`http://localhost:8188`), pull recent ComfyUI history into slots, embed the ComfyUI canvas, and store generation parameters (`metadata_json`) per image.

## How It Was Tested & Known Platform Limitations

- **Frontend test suite**: 66 automated tests across 7 files (`pnpm test` via Vitest + React Testing Library) covering project API contracts, socket auditioning, keyboard shortcuts, winner locking, CSV import, planning matrices, and ComfyUI integration.
- **Rust backend test suite**: 54 Rust test cases (`cargo test` in `src-tauri/`) covering SQLite migrations, socket/work services, asset ingestion, and bundle export/repair.
- **Platform build vs. hands-on testing matrix (`v0.1.0`)**:

| Platform | Automated CI Build ([Release workflow](https://github.com/FormAndNoise/Cartouche/actions)) | Hands-On Hardware Testing | Notes |
| :--- | :---: | :---: | :--- |
| **Windows (x64)** | Passed (`.msi`, `.exe`) | Manually verified | Tested on Windows 11 with local `.tarot` SQLite folders and live ComfyUI (`localhost:8188`). |
| **macOS (Apple Silicon `aarch64`)** | Passed (`.dmg`, `.app.tar.gz`) | Not yet tested on physical Mac | Unsigned CI build; Intel macOS requires building from source. |
| **Linux (x64)** | Passed (`.AppImage`, `.deb`, `.rpm`) | Not yet tested on physical Linux | Built on `ubuntu-latest` in GitHub Actions. |

---

## Quick Start & Download

### Download Pre-Built Releases

Pre-built desktop packages for `v0.1.0` are published on [GitHub Releases](https://github.com/FormAndNoise/Cartouche/releases/tag/v0.1.0). No database setup or toolchain is required.

- **Windows (x64)**: `Cartouche_0.1.0_x64_en-US.msi` or `Cartouche_0.1.0_x64-setup.exe`
- **macOS (Apple Silicon)**: `Cartouche_0.1.0_aarch64.dmg` (Intel Macs require building from source)
- **Linux (x64)**: `Cartouche_0.1.0_amd64.AppImage`, `Cartouche_0.1.0_amd64.deb`, or `Cartouche-0.1.0-1.x86_64.rpm`

### Build From Source

#### Prerequisites

| Tool | Minimum Version | Notes |
|---|---|---|
| Node.js | `>= 20.x` | [nodejs.org](https://nodejs.org) |
| pnpm | `>= 9.x` | [pnpm.io](https://pnpm.io) |
| Rust | Stable `1.77+` | [rustup.rs](https://rustup.rs) |
| Tauri CLI | `^2` | `cargo install tauri-cli --version "^2" --locked` |
| Native Toolchain | OS-specific | MSVC 2019+ (Windows), Xcode CLI (macOS), or `build-essential` + `libwebkit2gtk-4.1-dev` (Linux) |

#### Developer Commands

```bash
# 1. Clone the repository
git clone https://github.com/FormAndNoise/Cartouche.git
cd Cartouche

# 2. Install frontend dependencies and fetch Rust crates
pnpm install
cd src-tauri && cargo fetch && cd ..

# 3. Launch development environment
pnpm dev:tauri   # Desktop shell with Tauri 2 + Vite hot reload
pnpm dev         # Browser-only sandbox using in-memory MockBackendClient

# 4. Run automated test suites
pnpm test                              # Frontend Vitest suite (66 tests)
cd src-tauri && cargo test && cd ..    # Rust backend suite (54 tests)
make check                             # Full check (install, lint, test, build)

# 5. Build native release bundles
npx @tauri-apps/cli build
```

Compiled executables and installers write to `src-tauri/target/release/bundle/`.

---

## Use Cases

- **Tarot & Oracle Decks**: Track 78-card or custom-count decks across Major/Minor arcana, suits, and elements.
- **Trading Card & Board Games**: Stage creature art, frames, expansion cards, encounter tiles, and rulebook figures in fixed grids.
- **Icon Sets & UI Flows**: Audition visual variants and component states into locked slots.
- **Storyboards & Printmaking Series**: Sequence shot panels, limited-edition print runs, or photographic portfolios offline.

---

## ComfyUI Studio & Bidirectional Bridge

Cartouche connects to a local ComfyUI server (`http://localhost:8188`) to generate card illustrations, audition variations, and pull renders directly into sockets without manual file copying.

```text
+-------------------------+               +-------------------------+
|     Cartouche Deck      | --- Queue --> |     ComfyUI Server      |
|  * Socket Card Notes    |               |  * SD1.5 / SDXL / Flux  |
|  * Negative Prompt      | <-- Ingest -- |  * KSampler Execution   |
|  * KSampler & Model     |               |  * Image Output Cache   |
+-------------------------+               +-------------------------+
```

### Optional ComfyUI Custom Nodes

Copy the companion node pack into your ComfyUI `custom_nodes` directory to wire Cartouche directly into node graphs:

```bash
cp -r comfyui-cartouche path/to/ComfyUI/custom_nodes/
```

- `CartoucheReadSocketPrompt`: Pulls the active socket description/notes into a ComfyUI graph.
- `CartoucheSendToSocket`: Sends generated image tensors directly back to a Cartouche socket.

### Studio Capabilities

- **Single-Card Generation**: Open any unlocked socket in the Detail Panel, enter or edit the prompt in **Notes**, select checkpoint/sampler/aspect ratio, and queue directly to ComfyUI.
- **Batch Deck Generation**: Queue all unlocked sockets, empty sockets, or filtered subsets with 1, 2, 4, or 8 variations per slot and deterministic seed stepping.
- **History Import**: Scan recent ComfyUI renders with prompt, model, and seed metadata, and import chosen renders into any target slot.
- **Embedded Workflow Canvas**: Mirror `http://localhost:8188` inside Cartouche and lock the active canvas workflow as the deck's default generator, or paste an API-format workflow JSON override.
- **Parameter Recall**: Every generated or imported image stores its generation parameters in `metadata_json` so exact settings can be reloaded into the generator later.

---

## Architecture & Data Flow

Cartouche separates the React UI from native OS and SQLite services behind a unified `BackendClient` interface:

```text
+---------------------------------------------------------------+
| React 19 Frontend (Vite)                                      |
| Space Grotesk (Display) • Inter (UI) • IBM Plex Mono (Code)   |
+-------------------------------+-------------------------------+
                                | BackendClient Interface
                +---------------+---------------+
                v                               v
+-------------------------------+ +-----------------------------+
| TauriBackendClient (Prod)     | | MockBackendClient (Tests)   |
| tauri::invoke() IPC           | | In-Memory Fast State        |
+---------------+---------------+ +-----------------------------+
                v
+---------------------------------------------------------------+
| Rust Native Core (Tauri 2)                                    |
| Project Service • Socket Service • Work Service • Ingester    |
+---------------+-----------------------------------------------+
                v
+---------------------------------------------------------------+
| Portable .tarot Project Store                                 |
| ├── project.sqlite (6 Tables, WAL mode, Foreign Keys)         |
| ├── assets/ (<sha256>.<ext> Content-Addressed Store)          |
| ├── previews/ (<work-id>.webp Cached Previews)                |
| └── manifest.json                                             |
+---------------------------------------------------------------+
```

### SQLite Schema (6 Tables)

- `projects`: Project configuration, name, fixed socket count, and grid column layout (1–4).
- `sockets`: Slot positions, titles, notes, custom metadata JSON, lock status, and selected winner ID.
- `works`: Attached artwork candidates, SHA-256 hashes, filenames, media kinds, and timestamps.
- `previews`: WebP thumbnail cache records.
- `extracted_text`: Text extracted from attached reference documents.
- `import_jobs`: Background batch-import status, progress, and warnings.

---

## Role & Development Method

**Aarik Wells · [Form & Noise](https://github.com/FormAndNoise)**

I directed the product design, technical constraints, workflows, and verification for this project. AI systems generated the source code; I do not hand-write the implementation. I test each build against real workflows, log failures, and direct remediation—often using independent cross-model reviews as an extra check, not a guarantee.

## License

[MIT License](LICENSE) — Copyright (c) 2026 Aarik Wells (Form & Noise).
