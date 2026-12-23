---
title: The display picker names each WASM instrument
about: [profile-extension]
for: [profile authors]
date: 2026-12-23
commits: [2ecde090]
code: [tools/profile-builder/src/serve/displays.rs]
---

Ticking every WASM instrument in the [display picker](../how-it-works/how-does-the-display-picker-work.md) now writes each one's own key into the profile. Before, if a cockpit had several and the author ticked them all, the picker wrote `WasmInstrument` alone.

The picker is the list in the profile extension that fills in a profile's `displays`, the screens whose presses are played on every pilot's PC. WASM instruments are the ones built as compiled code rather than web pages, and the sim's names for them all start with `WasmInstrument`. So that word alone names every one the aircraft has, in every variant and on panels the sim hasn't loaded, not only the ones the author ticked.

For other instruments that share a name, the picker still writes the shared name once all are ticked, since it goes on working when the livery changes. A livery doesn't change a WASM instrument's key, so nothing is lost by writing it whole.

No published profile had `WasmInstrument` alone. An automated test covers the fix, and it wasn't tried in the sim, since it changes only what's written into the file.

**Watch for:** a profile of your own with `WasmInstrument` alone in `displays`. Pick displays again to replace it with full keys, which keep its `variants`. The picker sees only the panels the sim has loaded, so in an aircraft whose variants have different WASM instruments, pick again in each.
