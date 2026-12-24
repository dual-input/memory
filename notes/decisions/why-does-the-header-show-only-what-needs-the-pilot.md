---
title: Why does the EFB app's header show only what needs the pilot?
about: [efb-app]
date: 2026-11-10
rests_on: [how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies]
code: [src/platform/efb-shell/src/header, src/platform/efb-shell/src/frame.tsx, src/platform/efb-shell/src/discord.ts, src/platform/clients/src/apps.rs, src/engines/messages/src/clients.rs, src/packages/ui/src/controls/tab-bar.tsx]
---

The header sits above the tabs on every page of the [EFB app](../../parts/efb-app.md), so we keep it for what a pilot has to know whatever tab they're on: what state the session is in, and anything wrong with this PC or waiting on its pilot. When nothing is wrong, it shows nothing at all about trouble. Before it did this, nothing in the app said what state Dual Input was in or explained what preflight is.

The same thinking puts the tabs' amber dots on every page, and the button that takes control under the tab bar.

## The phase

The header's left end shows Dual Input's mark, its name, and the version, until this pilot is in the flight of a session in preflight or flying. Then the session's phase takes their place (`phaseOf` in `src/platform/efb-shell/src/frame.tsx`):

- **Preflight:** a pulsing dot and "PREFLIGHT" in the information color, a white with a cool tint, with the line "Sync starts when everyone's ready" under it. Preflight is the stretch before a flight starts, when each aircraft is held still while the crew get ready ([the docs on preflight](https://docs.dualinput.app/pilots/preflight)).
- **Flying:** a steady dot and "SYNC ACTIVE" in green.

The colors follow a Boeing flight mode annunciator, where a mode that's armed shows white and one that's engaged shows green, and the app's sky blue stays the color of what can be pressed (`src/platform/efb-shell/src/header/phase.tsx`). A pilot in a session who isn't in the flight yet, such as a joiner still at the world map, still sees the mark and the version.

After the phase's name come the icons of the features being shared in the session, a plane for traffic and a headset for ATC audio. [The Traffic and ATC audio tabs' note](what-do-the-traffic-and-atc-audio-tabs-show.md) says when they show.

## The pill and its rows

At the header's right, a pill shows each thing that needs the pilot, as a short word and an icon: a red X for an error, an amber triangle for a warning, and a sky arrow for news. With more than three, the pill shows the icons alone. Resting the pointer on it for 0.2s grows it into an island of rows over the dimmed window, one row for each, and a press keeps it open until a press elsewhere or Escape. With nothing to show, there's no pill, and nothing opens.

Each row's title says what's wrong, and its detail what that costs the pilot. The rows come in this order (`issuesOf` in `src/platform/efb-shell/src/header/issues.tsx`):

| Pill's word | Title | Outside a session | In a session |
| --- | --- | --- | --- |
| Internet | "Your PC seems offline" | An error: Dual Input needs the internet to host or join | Still an error: every link to the crew is down, and Dual Input will reconnect the pilot and catch them up when it's back |
| Servers | "Can't reach our servers" | An error: Dual Input needs them to connect the crew | A warning: pilots can't join or rejoin until they're back |
| Firewall | "Windows Firewall is blocking Dual Input", with Fix | An error: the pilot can still connect through our relay servers, with more latency | A warning: connections may run through the relays |
| Screens, WASM, Helper, Mouse, Audio, Keybind | The notification's own title and detail | Trouble in one of Dual Input's own pieces, red or amber by its level | The same |
| Update | "Dual Input 1.0.3 is available", with View update | News, with the version the pilot has | No row |

- **Offline stands in for our servers.** With no internet, Dual Input can't tell whether they answer, so the servers' row shows only while the PC is online. Both come from the network's check of what this PC reaches ([what the network shows the pilot](../how-it-works/what-does-the-network-show-the-pilot.md)).
- **Our servers and the firewall turn into warnings in a session**, since a running session doesn't wait on our servers, and its links have found their paths already, so the crew flies on, at worst more slowly through a relay.
- **Fix stays in a session.** It asks the tray app to add the firewall rule, with Windows' UAC prompt, and says "Waiting for Windows". The network library, iroh, tries again every 60s to connect the PCs directly while no direct path is fast ([how fast a connection moves to the relay](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)), so a link through a relay could go direct within a minute of the rule going in. That the new rule lets it is our inference, not something we measured. How the tray app hears the ask is in [why the EFB app talks to the tray app directly](why-does-the-efb-app-talk-to-the-tray-app-directly.md), and the docs show Fix in [Direct vs. Relay](https://docs.dualinput.app/pilots/direct-vs-relay).
- **The update's row hides in a session**, since installing restarts the sim. It shows whether the new version has been found, is downloading, or is downloaded, since to the pilot those are one thing. View update opens the Settings tab and scrolls it to the update ([what the Settings tab holds](what-does-the-settings-tab-hold.md)).
- **Trouble in Dual Input's own pieces** is a notification the core raises that lands on the header: the panel bridge not loading on the cockpit's screens, our module inside the sim stopped or missing, and the core's Windows helper down or refusing the mouse, audio, or a key (`WORDS` in `src/platform/efb-shell/src/header/raised.ts`). The [banner](../../parts/efb-app/banner.md) shows the same notification as a card, and a click on the card opens the header onto its row, so a pilot who dismisses the card loses nothing. A row that cleared before the click came opens nothing.

### The line to our Discord

Under the rows, when something is wrong, a line says "Not sure what to do? Ask on our Discord", since a pilot our words haven't helped needs a way to people. It doesn't show for an update alone, which is news and not trouble, or while the PC is offline, since Discord couldn't load.

A page in the sim can't open anything outside it, so the line asks the core, Dual Input's service, with `clients.open-discord`. The command takes no link: the core holds the invite itself (`DISCORD_INVITE` and `DISCORD_APP_INVITE` in `src/engines/messages/src/clients.rs`). Any add-on's page in the sim can send the core a command, and a core that opened whatever link it was sent would open anything for any of them.

The core opens the invite in the pilot's Discord app when Windows names a program for `discord:` links and that program is there, and otherwise in their browser. A browser where the pilot isn't signed in to Discord shows a form to create an account. With Discord closed, a `discord:///invite/` link started the app on the invite (seen on Discord 1.0.9266 on our development machine, 2026-11-02). Discord documents no form for that link, so a later version of its app may not take it.

The Settings tab's Recordings section opens our Discord the same way.

## What has no row

- **The service.** Without the core, the app's whole window shows a screen of its own, Reconnecting, Not running, or Closed, which covers every tab, and an add-on from another version gets its own screen too. On Not running, Closed, and the other version's screen, the header shows the mark, the name, and the version, with no pill; under Reconnecting it stays as it was, dimmed with the rest of the window.
- **The sim.** The core's link to the sim ends only when the sim does.
- **The aircraft**, which home, the Session tab's first page, names.
- **A crewmate**, whose row in the crew list says what's wrong with them.

## The tabs' dots

An amber dot, 8px across, at the lower right of a tab's icon in the tab bar says that tab holds a warning, so a pilot sees it from every page. Two things light one today:

- **Traffic**, while either of a receiving pilot's two counts is above 0 ([the Traffic tab](what-do-the-traffic-and-atc-audio-tabs-show.md)).
- **Settings**, while the output device the pilot picked is missing ([the Settings tab](what-does-the-settings-tab-hold.md)).

A part of the app lights its tab's dot with the shell's `setDot` ([how a feature shows itself in the EFB app](../how-it-works/how-does-a-feature-show-itself-in-the-efb-app.md)).

## Five tabs, and take control under them

The tabs are Session, Traffic, ATC audio, Figures, and Settings, in that order. Session holds home until the pilot hosts or joins, and then the session ([the Session tab](../../parts/efb-app/session-tab.md)). Every tab's page stays mounted while another shows, so it keeps its scroll and what's typed in it.

The button that takes control of the aircraft sits under the tab bar, on every tab, since taking control can't wait for a tab switch. [How does a pilot take control?](../how-it-works/how-does-a-pilot-take-control.md) has how the button works.

## Left open

Whether another pilot can still join this pilot's session when only this PC can't reach our servers, which nobody has tried.
