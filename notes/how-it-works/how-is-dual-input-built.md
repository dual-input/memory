---
title: How is Dual Input built?
about: [architecture/building]
date: 2026-12-03
code: [tools/build.ts, tools/setup.ts, tools/dev.ts, tools/lib/dev-build.ts, tools/lib/release.ts, tools/lib/install.ts, tools/lib/cargo.ts, tools/lib/sdk.ts, rust-toolchain.toml, package.json, .cargo/config.toml]
---

With one command, `node tools/build.ts`, which checks the PC is set up right, runs each compiler in turn, and lays out the finished files under `target/`. A word after it does more: `install` puts the result into the sim, `stage` and `switch` update the Dual Input a developer flies with, and `release` makes what pilots get.

Most of Dual Input is written in Rust, which Cargo builds. The screens and scripts are TypeScript, which esbuild bundles into JavaScript. Node runs the tools that tie the two together.

## Setting up a new PC

Dual Input builds on Windows only. You need no copy of the sim to build it or to run its automatic tests.

1. **Install Visual Studio's Build Tools,** with the C++ workload. Rust links with them, and some of our libraries are written in C. By rustup's docs, they need a license to one of Visual Studio's editions, Community among them ([rustup](https://rust-lang.github.io/rustup/installation/windows-msvc.html)).
2. **Install rustup,** then run `rustup toolchain install` in the repository. `rust-toolchain.toml` names the version, 1.95.0, and the extra target our code in the sim compiles for.
3. **Install LLVM.** bindgen, which [writes our declarations from the SDK's headers](../decisions/why-does-the-build-use-one-pinned-sdk.md#our-declarations-come-from-its-headers), needs its libclang. If a build can't find it, set `LIBCLANG_PATH` to LLVM's `bin` folder, as GitHub's runs do with `C:\Program Files\LLVM\bin`. Whether every PC needs that is unverified.
4. **Install Node** 22.18.0 or later, the first that runs our TypeScript tools as they are.
5. **Run `npm ci`** at the root. It installs the exact packages the lockfile names, two of them from repositories of our own on GitHub.
6. **Run `node tools/setup.ts`.** It installs cargo-msfs, the tool by Navigraph that builds our module for the sim, and the sim's SDK, Microsoft's kit for making add-ons. It takes a while: 15 to 18 minutes on GitHub's PCs (measured 2026-11-21). When it's done, `%APPDATA%\cargo-msfs\data\msfs2024\version.txt` exists.
7. **Run `cargo build`, `cargo test`, and `node tools/build.ts`.** If each finishes with no error, the PC is ready.

git has to be on the PATH too, since the core's build reads which commit it's building.

After a pull, run `npm ci` if the lockfile changed, and `node tools/setup.ts` at any time. It skips what's already there.

A few jobs need more:

| To do this | You also need |
| --- | --- |
| Pack an installer, with `node tools/release.ts pack` | The .NET SDK, version 8 or later |
| Fly with your build | MSFS 2024 |
| Compile [the files only the sim can](how-is-our-package-for-the-sim-put-together.md#the-files-only-the-sim-can-compile) | MSFS 2024, and for the pilots' figures, the SDK installed with its own installer as well |

## What each command does

| Command | Use it to | What it makes |
| --- | --- | --- |
| `node tools/build.ts` | Check that everything still builds | Each program's development build, and our package for the sim, in `target/sim-package/dualinput` |
| `node tools/build.ts install` | Try a change to our code in the sim | The same, then copies the package into the sim's Community folder, where add-ons go. The sim must be closed |
| `node tools/build.ts stage` | Rebuild the Dual Input you fly with, while it and the sim keep running | The same, then what pilots would get, in `target/release-folder-next`, and the profile extension |
| `node tools/build.ts switch` | Put what `stage` built in place, in seconds | Nothing new |
| `node tools/build.ts release` | Lay out a release, as GitHub does for each one | As `stage`, but straight into `target/release-folder` |
| `node tools/build.ts extension` | Work on the [profile extension](../../parts/profile-extension.md) or the profile format | Only the extension, as a `.vsix` in `target/profile-extension/`. It needs no SDK |

It takes one word at a time.

All but `extension` and `switch` run these steps first, in this order, and stop at the first that fails:

1. Check that the SDK is [the version we build with](../decisions/why-does-the-build-use-one-pinned-sdk.md).
2. Check that [the sim's files we start from](how-do-we-notice-a-sim-update-that-changes-a-file-we-copied.md) haven't changed.
3. Check that the banner's panel, a file only the sim can compile, was compiled after its last edit.
4. Write [the messages' TypeScript types](how-are-our-messages-defined.md) again from the Rust ones.
5. Build the tray app's window, then the programs: `cargo build` at the root, in `src/apps/desktop`, and in `src/apps/mcp-server`.
6. Bundle our pages and scripts for the sim, and run [the Coherent GT check](what-does-the-coherent-gt-check-catch.md) on them, which finds what the sim's browser can't run.
7. Build our module for the sim with cargo-msfs, and [lay out the package](how-is-our-package-for-the-sim-put-together.md).

## What builds each piece

| Piece | Built with | From |
| --- | --- | --- |
| The core, the core helper, the profile builder, the MCP server's launcher | `cargo build` | The repository's root |
| The tray app | esbuild for its window, then `cargo build`, which puts the window inside the program | `src/apps/desktop` |
| The MCP server, which gives an AI tool the profile extension's features | `cargo build` | `src/apps/mcp-server` |
| Our module in the sim | cargo-msfs | `src/sim-package/wasm-module` |
| Our pages and scripts in the sim | esbuild | `src/sim-package/pages`, and the `panel/` folders of features and platform units |
| The profile extension | esbuild, then [a packer of our own](../decisions/why-do-we-pack-the-profile-extension-ourselves.md) | `src/apps/profile-extension` |

A plain `cargo build` at the root skips the tray app and the MCP server, which are [workspaces of their own](../decisions/why-does-one-cargo-workspace-hold-nearly-every-crate.md), and our module, which only cargo-msfs can build.

Four things are built elsewhere: [the backend and the docs](how-do-the-backend-and-the-docs-go-live.md), [the submission bot](how-is-the-submission-bot-built.md), and the profiles, which [have a repository of their own](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md).

## What the release folder holds

`release` and `stage` lay out one folder. An installed Dual Input runs from the same folder, under the name `current\`.

| File | Where it comes from |
| --- | --- |
| `dualinput-desktop.exe` | The tray app, with its window's pages inside |
| `dualinput-core.exe`, `dualinput-core-helper.exe` | The core and the core helper. Their build scripts add Dual Input's icon and name, which Task Manager shows |
| `SimConnect.dll` | The SDK. The core talks to the sim through it |
| `VCRUNTIME140.dll`, `VCRUNTIME140_1.dll`, `MSVCP140.dll` | The newest Visual Studio on the PC that builds. `SimConnect.dll` needs them, and with them beside it no pilot has to run Microsoft's installer for them, which asks for an administrator (user, 2026-10-21) |
| `dualinput\` | [Our package for the sim](how-is-our-package-for-the-sim-put-together.md). The tray app [copies it into Community](how-does-our-package-get-into-community.md) |

No tool for writing profiles is in it. The extension's `.vsix` goes out beside the installer, as a file of its own. [How a release is made](how-is-a-release-made.md) goes on from here.

## Seeing your change run

### A page, with no sim

`node tools/dev.ts efb` shows the EFB app, our app on the sim's tablet, in a window that draws as the sim does, and loads it again after each edit. The window is the debugger that comes with the SDK, and [it matches the sim closely](../findings/how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md). `banner` works the same way, and so does `kit`, the components our screens are made of.

The tray app's window (`desktop` and `welcome`), `profile-extension`, and the submission bot's pages (`bot`) don't run in the sim. Open `http://127.0.0.1:5190` in a browser for those.

Our apps' pages talk to a stand-in for the program behind them, such as the core, with made-up pilots, so any state can be shown.

### Our code in the sim

Close the sim, run `node tools/build.ts install`, and start the sim again. The sim reads its add-ons only as it starts, so the command refuses while the sim runs.

If you changed the programs too, use `stage` and `switch` instead. After a change to the messages our programs send each other, a page from one build and a core from another can misread each other, and [only the core's log says so](../decisions/why-does-each-program-carry-one-version-and-the-message-crates-hash.md#what-each-side-does-on-a-mismatch).

### Everything, as you fly it

The dev app is the tray app run from `target/release-folder`. It starts the core that lies beside it.

1. Run `node tools/build.ts stage`. It takes minutes, and you can keep flying. It ends by saying whether our package changed, and so whether the sim has to close.
2. Quit Dual Input from its tray icon, and close the sim if `stage` said to.
3. Run `node tools/build.ts switch`. It takes seconds.
4. Start `target/release-folder/dualinput-desktop.exe`. In VS Code, run "Developer: Reload Window".

`switch` changes nothing if nothing is staged, if a program still runs from `target/release-folder`, or if the package changed and the sim is running. Otherwise it goes through these in order:

1. It copies our package into Community, only if it changed.
2. If VS Code's `code` command is on the PATH, it installs the extension. Then, if [the MCP server has been set up](how-is-the-mcp-server-set-up.md), it swaps that server's programs and stops the old ones. The new server starts at the AI tool's next request. Without `code`, it does neither.
3. It renames the staged folder to `target/release-folder`, and keeps the one before as `target/release-folder-old`.

If a step fails, fix the cause and run `switch` again. It picks up from the same staged build.

## Traps

- **Never set `RUSTFLAGS`,** not even to nothing. It silently replaces two sets of options. One is in `.cargo/config.toml`, and [keeps the core's math the same on every PC](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md). The other is cargo-msfs's own, for our module. The core refuses to compile without the first, with "dualinput-core must link the C runtime statically". Some ready-made GitHub actions set it for you, so ours installs Rust with rustup.
- **Quit the installed Dual Input before you start the dev app.** Both use the same data folder, and only one tray app runs for each. A second one just opens the first one's window, so you'd be looking at the installed version. The installed one also puts its own package back into Community whenever the version there isn't its own.
- **A dev app never updates itself and never writes to Community.** Only an installed one does. That's what `install` and `switch` are for.
- **"Start with Windows" in the dev app points Windows at `target/release-folder`,** in place of the installed one.
- **Your build can't reach our relays,** the servers that carry a session when two PCs can't connect directly. Only a release is built with [their tokens](how-is-a-relay-deployed.md). A setting can name a relay.

## When the build stops

| It says | What to do |
| --- | --- |
| "msfs-sdk.txt names SDK …, but …" | Run `node tools/setup.ts` |
| "the sim's … differs from src/sim-package/stock/" | A sim update changed a file we copy. [What to do](how-do-we-notice-a-sim-update-that-changes-a-file-we-copied.md#what-to-do-when-one-changed) |
| "the banner's panel definition changed since it was compiled" | [Compile it with the sim closed](how-is-our-package-for-the-sim-put-together.md#compiling-them-again) |
| "our code in the sim runs what Coherent GT can't" | Each line names the file and what to change. [What it checks](what-does-the-coherent-gt-check-catch.md) |
| "dualinput-core must link the C runtime statically" | Something set `RUSTFLAGS`. Remove it from your environment |
| "not installed: FlightSimulator2024.exe is running" | Close the sim |
| "not switched: … runs from target/release-folder" | Quit the dev app |

A build that passes isn't a tested change: [how Dual Input is tested](how-is-dual-input-tested.md) says what to run before a push.

## In the code

`tools/build.ts` holds the order of the steps, and its first lines describe each command. Each step is in a file of `tools/lib/`. When you add a program or package that `cargo build` doesn't build, add its build to `tools/build.ts`.

`buildPrograms` in `tools/lib/cargo.ts` finds each program by the path Cargo reports, so no tool runs one left over from another build. `tools/build.test.ts`, `dev-build.test.ts`, `install.test.ts`, and `package.test.ts` in `tools/` cover the rest.

## Where to check

- **The time `setup.ts` takes:** `experiments/areas/build/results/2026-11-21-ci-runs.txt`.
- **`RUSTFLAGS`:** `experiments/areas/build/results/2026-10-18-static-c-runtime.txt`, and `tools/core.test.ts`, which tries a build with it set to nothing.

## History

- 2026-12-03: There was no `stage` or `switch`. A developer ran `release` and `install`, with the dev app stopped and often the sim closed for the whole build of about 7 minutes (user, 2026-12-03).
