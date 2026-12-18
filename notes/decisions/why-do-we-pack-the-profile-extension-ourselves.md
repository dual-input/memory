---
title: Why do we pack the profile extension ourselves?
about: [profile-extension]
date: 2026-11-22
rests_on: []
code: [tools/lib/vsix.ts, tools/release.ts]
---

Because vsce, Microsoft's packer for VS Code extensions, would add 135 packages to every install of our dependencies, and a `.vsix` is a zip whose format has held for ten years. So `tools/lib/vsix.ts` writes the profile extension's `.vsix` itself, with Node's own deflate and CRC-32 and no dependency. The profile extension is the VS Code extension for writing profiles. How the packed file reaches authors is in [how is the profile extension released?](../how-it-works/how-is-the-profile-extension-released.md)

## What vsce costs

On 2026-11-22, `@vscode/vsce` 4.1.1 on its own installed 135 packages, 50.4 MB, in 11.6s from an empty cache and 6.5s through a warm `npm ci`. The root's lockfile held 218 packages then. CI runs `npm ci` in several of its jobs, so each would pay it.

## Why our own is safe

- **VS Code reads one file.** Installing a `.vsix`, VS Code 1.140.0 reads only the extension's manifest, `extension/package.json`, from the zip. No bundle of its code holds the string `.vsixmanifest` (read in its `sharedProcessMain.js`).
- **The Marketplace's manifest hasn't changed.** vsce 1.0.0, of 2015-12-16, and 4.1.1, of 2026-11-16, write the same `extension.vsixmanifest` around it. 4.1.1 only adds optional properties, such as the engine, the target platform, and pre-release (read in each npm package).
- **We write that manifest as vsce does.** `tools/lib/vsix.ts` writes `extension.vsixmanifest` and `[Content_Types].xml` with the fields vsce 4.1.1 writes for an extension like ours (read in its `out/package.js`, `toVsixManifest` and `toContentTypes`).

It also packs the same files to the same bytes: `extension.vsixmanifest`, `[Content_Types].xml`, and the manifest, `extension/package.json`, come first, then the extension's own files in order of their paths, with every entry's time set to 1980-01-01, the format's first.

vsce still publishes, since publishing on the Marketplace is its job. It runs in the release's one Marketplace job, through `npx` at a pinned version, so it never enters the lockfile.

## What it costs

- **When the Marketplace changes what it reads, our packer changes by hand.** Nothing upgrades it for us.
- **A file of a new type needs its media type added.** The packer refuses a type it has none for, and names `MEDIA_TYPES` in `tools/lib/vsix.ts`.
- **It writes only what this extension needs.** vsce adds assets for a README, a changelog, and a license file, and tags for themes, snippets, and words from the description. Ours writes none of those, so packing a README would need its asset added as vsce adds it.

## What it was chosen over

**vsce in the lockfile**, with `vsce package` in the build. It would have been one line, and 135 packages in every job that runs `npm ci`.
