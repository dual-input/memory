---
title: AI tools are told to read about sync first
about: [profile-extension, sync]
for: [profile authors]
date: 2026-12-17
commits: [80360104]
code: [src/apps/mcp-server/src/tools.rs]
---

An AI tool that helps write an aircraft's profile is now encouraged to read how sync works before it starts, in this memory. How much it reads is up to the tool.

Earlier the same day, we had pointed AI tools here only [for what the docs don't explain](2026-12-17-ai-tools-can-read-how-dual-input-works.md). But the docs are there to get an author started, so a tool that read only them would begin without knowing what Dual Input does with a profile.

**Watch for:** tools that read far more than they need. The index and one part's page come to about 2,500 tokens, and a note to about 900.
