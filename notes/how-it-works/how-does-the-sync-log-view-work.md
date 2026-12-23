---
title: How does the Sync log's view work?
about: [profile-extension/sync-log]
date: 2026-11-30
code: [src/apps/profile-extension/sync-log/src, src/apps/profile-extension/src/sync-log.ts, src/apps/profile-extension/src/sync-log-text.ts, tools/profile-builder/src/serve/sync_log.rs]
---

It lists every change Dual Input handled on this PC, one row each with the newest at the bottom, and a click opens a row to show what was done about it, step by step. The [Sync log](../../parts/profile-extension/sync-log.md) belongs to our VS Code extension for writing profiles, the files that say which of an aircraft's controls to sync. This note is about the view itself. [What does a row in the Sync log show?](what-does-a-row-in-the-sync-log-show.md) explains the rows and their words.

## Where it is

It's a tab in VS Code's bottom panel, beside Problems and Terminal. "Dual Input: Show Sync log" opens it, and so does a button in the title bar of [the Dual Input panel](how-does-the-dual-input-panel-work.md), the extension's view in the side bar. It isn't part of that panel because a row's steps read as sentences, which need a wide, short space.

## The list

- **A row opens in place.** Its line stays where you clicked, and its steps unfold below it, with any notes at the end. Several rows can be open at once.
- **It stays at the newest row** until you scroll up, and again once you scroll back down.
- **A key is a link.** Clicking an entry's key, in a row or in a `waits for` step, opens the entry's line in the editor. This still works after the session has ended.
- **It never follows the cursor,** unlike [Run](how-does-run-try-one-entry-in-the-sim.md#following-the-cursor). It lists every entry in the order things happened.
- **Numbers show at most 3 decimals,** and a text is cut at 120 characters, with the whole of it on hover.
- **Keys, names, and values have the colors they have in the profile.** Lime, which means [a live value](how-does-the-extension-show-live-values.md) elsewhere in the extension, isn't used, since each value here is from the moment of its step.

Only the rows near the part on screen are drawn, in blocks of 50, so a full log of 10,000 rows stays quick.

**Definitions.** Each of the sync engine's words has a dotted underline. Resting the mouse on one for 400ms shows what it means, and a click keeps that open until Escape or a click elsewhere. There's no link to the docs from it yet, because [their page of the log's words isn't written](../items/write-the-rest-of-the-reference.md).

## Finding an entry

The filter box searches the entries' keys, and nothing else in a row:

| Typed | Shows |
| --- | --- |
| `alt hold` | `ap_altitude_hold`: each word has to be part of a word of the key, in any order |
| `battery1` | `battery_1`, though its parts are written together |
| `alt hold, battery` | Entries that match either |
| `light, -taxi` | Every light but the taxi light |
| `-trim, -yoke` | Everything but the trim and the yoke |

A word with a dash in front hides entries for the whole filter, not only for the name it stands beside. Otherwise `-trim, -yoke` would show nearly everything, since whatever one name hides, the other would let through.

How words find a key comes from the variable search in fsc-editor, our earlier editor for FS Copilot's profiles, with three things left out. The log keeps its order, so it has no ranking. Without ranking, searching by initials would match far too much. And quotes for an exact match add nothing when the author wrote the keys.

## Hiding a playback's catch-up

When [the recorder](how-does-the-recorder-play-a-recording-back.md) plays a recording back, it first puts the cockpit back to where the recording began. That makes a row for nearly every entry in the profile, above the changes the author wants to see. In a test on the Black Square Baron 58P, 180 of a playback's 252 rows were these (`experiments/areas/profiles/results/2026-11-26-sync-log-in-the-sim.txt`).

So the Filters menu has "Hide playback catch-up", which is on by default. The Filters button lights up only while it's hiding something. A crew member's catch-up always shows, and so do the recording's own changes.

## Clearing it

Clear empties the log. The arrow beside it has one option, "Clear when you press Play", also on by default. With it on, pressing the recorder's Play empties the log before the cockpit is put back, so the log holds that playback alone. An AI tool that plays a recording clears [its own log](how-does-a-sync-decision-reach-the-sync-log.md#the-language-server-keeps-it), not this one.

This option and "Hide playback catch-up" are VS Code settings, `dualInput.syncLog.clearOnPlay` and `dualInput.syncLog.hidePlaybackCatchUp`. VS Code throws the view's page away while it's hidden, and would forget them otherwise. What was typed in the filter box, and which rows were open, do go with the page.

## Exporting it

Export copies the log as text, or saves it to a file such as `sync-log-2026-11-27-1942.txt`, so an author can send us the log of a sync that went wrong. It reads the way the view does, with every step and note, and needs no tool to open.

It holds every row, including the ones the filters hide, because a row someone filtered out is often the one that explains the rest. The text starts with the extension's version and the time. On a row's first line, a value is cut at 32 characters, and the steps below have it whole.

## When no rows show

| It says | Because |
| --- | --- |
| Nothing synced yet | The log is empty. It needs a session's flight |
| Playback catch-up filtered out | Every row the filter box lets through is one that "Hide playback catch-up" hides. A link shows them |
| No results for … | The filter finds no entry, or its words with a dash hide every one. The line below says which, with a link to clear the filter |

## After a Run

[Run](how-does-run-try-one-entry-in-the-sim.md) sets one control for the author, to try out its `write`. What Run decides isn't in the log, because Run works outside the sync: it skips most of what happens to another pilot's change, such as waiting for other writes. The sync then sees the control move and treats it as the author's own change, so the log shows a `local change`.

That could be mistaken for the entry's sync, so such a row gets a note: "You ran battery's write 40ms before this. Run writes outside the sync, so its write shows as a local change, without a sync's steps. To see those steps, record a change and play it back."

- The note goes on each local change of that entry while the Run is going, and for 1.5 seconds after its last action. That's as long as the sync gives any write to show in the cockpit.
- A Run that turns a knob in many steps can take seconds, and every step's row gets the note. For a pace in frames, the time is worked out at 30 frames a second, so a slow PC's last step still counts.
- It says when the Run was, not that the Run caused the change. The log can't know that.

To see every step of an incoming change without a second pilot, [record the change and play it back](../decisions/why-does-a-playback-arrive-as-another-pilots-changes.md).

## In the code

- `sync-log.tsx` in `src/apps/profile-extension/sync-log/src` draws the view, `rows.ts` beside it has the filter (`namesIn`, `shows`), the reason nothing shows (`whyNone`), and the notes' text (`noteOf`), and `definitions.tsx` shows the definitions.
- `src/apps/profile-extension/src/sync-log-text.ts` writes the exported text, from the extension's own copy of the rows.
- `ran` and `takes` in `tools/profile-builder/src/serve/sync_log.rs` time the note after a Run. `reveal` in `sim.rs` beside it finds an entry's line, and `send_tape` there clears the log on Play.
- The dev page `profile-extension` draws the log with made-up rows, so it can be worked on with no sim.

## History

- 2026-11-30: The filter couldn't hide an entry, and it said that nothing matched when every match was a playback's hidden catch-up.
- 2026-11-29: The filter looked for what was typed as one run of characters, so `altitude hold` didn't find `ap_altitude_hold`.
- 2026-11-29: Play left the log as it was, and "Hide playback catch-up" came back on each time the view was reopened.
- 2026-11-28: The log couldn't be exported.
- 2026-11-27: A playback's catch-up always showed.
