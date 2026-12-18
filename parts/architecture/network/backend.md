---
name: Backend
also: [invite code, session code, api.dualinput.app, Cloudflare Worker, D1]
date: 2026-12-18
code: [src/backend/]
---

The backend is a small server of ours that hands out invite codes, and tells a pilot who types one in how to reach the rest of the crew. Once the crew's PCs are connected, nothing in a session waits on it.

It runs on Cloudflare, at `api.dualinput.app`. It's part of the [network](../network.md).
