---
title: How is the profile extension released?
about: [profile-extension]
date: 2026-11-27
code: [tools/lib/profile-extension.ts, tools/lib/vsix.ts, tools/build.ts, tools/release.ts]
---

With every release of Dual Input, at the same version. The release's build packs the profile extension, the VS Code extension for writing profiles, into one `.vsix` file. The release attaches that file beside Dual Input's installer and, once the release is published, puts it on VS Code's Marketplace. VS Code then updates the extension as it does any extension from the Marketplace.

## What the build packs

`node tools/build.ts extension` builds the profile builder and the MCP server's launcher with Cargo's release profile, and the MCP server in its own Cargo workspace. Then it bundles the extension's TypeScript with esbuild into one file, and packs it all into `target/profile-extension/dualinput-profiles-<version>.vsix` (`packProfileExtension` in `tools/lib/profile-extension.ts`). `node tools/build.ts release` packs it too, after the programs a release ships.

The `.vsix` holds:

- `dist/extension.js`, the extension itself, with no `node_modules`, since VS Code provides `vscode`;
- the grammar, `language-configuration.json`, the extension's icon, and the language's two icons;
- the webviews of the Dual Input panel, the Sync log, and the Testing panel, with their stylesheet and fonts;
- in `bin\`, three Windows programs: `dualinput-profile-builder.exe`, whose `serve` is the extension's language server, and the MCP server's `dualinput-mcp-server.exe` and `dualinput-mcp-launcher.exe`.

The version in the tree's manifest is `0.0.0`. The build writes Dual Input's own version, from the root `Cargo.toml`, into the packed copy. So the extension's version names the release whose engine it checks and builds with ([which release does the extension check and build with?](which-release-does-the-extension-check-and-build-with.md)).

Its manifest for the Marketplace names the target platform `win32-x64`, since the builder inside is a Windows program. VS Code takes the package that matches its own platform (documented, [publishing extensions](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)), so the Marketplace offers it to Windows alone.

We write the `.vsix` with a packer of our own, `tools/lib/vsix.ts`, rather than with vsce, Microsoft's: [why do we pack the profile extension ourselves?](../decisions/why-do-we-pack-the-profile-extension-ourselves.md)

## How a release carries it

The release workflow, `.github/workflows/release.yml`, runs the steps of `tools/release.ts`:

1. **`pack`** copies the `.vsix` into `target/releases` beside the installer's packages, which the build job keeps as its artifact.
2. **`upload`** uploads the release as a draft, then attaches the `.vsix` to it with `gh release upload`.
3. **`check`** fails unless the draft holds the `.vsix`, as it does each of the installer's files.
4. **`publish`** publishes the draft as the newest release.
5. **`marketplace`**, in a job of its own, publishes the same `.vsix` on the Marketplace with `vsce publish --oidc --packagePath`. vsce runs through `npx` at a pinned version, `@vscode/vsce@4.1.1`, in that job alone, so it never enters the lockfile.

vsce signs in through the Marketplace's Trusted Publishing. It trades the job's GitHub OIDC token for a Marketplace credential, by a policy on the publisher `dual-input` that names the repository owner `dual-input`, the repository `dualinput`, and the workflow `release.yml`. So the repository holds no secret for it. A personal access token was the other way, and Azure DevOps retired those on 2026-12-01.

## How an author gets it

- **From the Marketplace**, as [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools) shows. VS Code updates it from then on, as soon as each release is out.
- **From a release's assets**, as `dualinput-profiles-<version>.vsix`, installed from the Extensions view's ⋯ menu, with Install from VSIX…, or with `code --install-extension`.

A developer working on the extension or on the format installs the `.vsix` their own tree builds. `node tools/build.ts switch`, after `stage`, installs it in VS Code for them, with `code --install-extension --force`.

## History

- 2026-11-27: The `.vsix` held no MCP server. Stage 22o put its two programs in `bin\` beside the builder.
