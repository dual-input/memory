---
title: Does SimConnect text show the pilot anything?
about: [sim/simconnect]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, SimConnect 12.2.0.0, Black Square Baron 58P]
code: [experiments/areas/interface/p01-simconnect-text.mjs]
---

Nothing the pilot noticed. `SimConnect_Text`, the call that asks the sim to show a line of text or a short menu, was answered as displayed for two of our three texts, and the pilot, watching the screen as each was sent, didn't see any of them appear. Whether the sim draws them somewhere we don't know.

[SimConnect](../../parts/sim/simconnect.md) is the sim's interface for programs outside it. We tried this call on 2026-10-04 as a way to show a pilot Dual Input's notifications, such as a lost connection, and whether its menu could carry a choice such as "Disconnect and take control".

## What each kind of text answered

Our probe p01 sent three texts in a flight, each opened by a beep so the pilot knew when to look. The sim answers each text with a result event, and these came back (`experiments/areas/interface/results/p01-simconnect-text-2026-10-04-05-50-31.txt`):

| Type | For | The sim answered |
| --- | --- | --- |
| `SIMCONNECT_TEXT_TYPE_PRINT_WHITE`, a line of text | 6s | `SIMCONNECT_TEXT_RESULT_DISPLAYED`, at once |
| `SIMCONNECT_TEXT_TYPE_SCROLL_YELLOW`, a scrolling line | 8s | `SIMCONNECT_TEXT_RESULT_QUEUED`, at once, and never `DISPLAYED` |
| `SIMCONNECT_TEXT_TYPE_MENU`, a title, a prompt, and two choices | 15s | `DISPLAYED`, at once, and then neither a choice nor `SIMCONNECT_TEXT_RESULT_TIMEOUT` |

Each answer came the moment its text was sent, and SimConnect raised no exception.

## What the pilot saw

Nothing, at any of the three beeps. They didn't know where on the screen a text would show, or what it would look like, so a text that drew small or somewhere unexpected could have been missed. With no menu on screen, they picked no choice either.

## What the SDKs say

The MSFS 2020 SDK's page for it calls `SimConnect_Text` "deprecated and cannot be used in Microsoft Flight Simulator" ([SimConnect_Text](https://docs.flightsimulator.com/html/Programming_Tools/SimConnect/API_Reference/General/SimConnect_Text.htm)). We found no MSFS 2024 page for it, yet the 2024 SDK's `SimConnect.h` still declares the function, its types, and its results (read in MSFS 2024 SDK 1.7.3). So it compiles and answers, and by the 2020 docs does nothing.

## What we did with it

We dropped it without trying further, since an object of our own carrying an HTML gauge would let us decide how a notification looks and where it sits. That object was parked the same day, and Dual Input's [banner](../../parts/efb-app/banner.md) is an in-game panel instead ([why the banner is an in-game panel](../decisions/why-is-the-banner-an-in-game-panel.md)).

## Left open

Whether the texts show anywhere, such as in VR, in another view, or with some setting of the sim's, and whether the scrolling text would have been displayed after a longer wait.
