---
title: What does Dual Input run, and when?
about: [architecture]
date: 2026-12-08
code: [src/apps, src/sim-package, src/backend/wrangler.jsonc, src/bot/wrangler.jsonc, src/relays/relays.toml]
---

A small tray app runs all day, and starts Dual Input's main program, the core, whenever the sim runs. In a session, when pilots fly together, a helper program joins them and our code inside the sim goes to work. A few servers help the pilots' PCs find each other.

With the sim closed and no session, only the tray app runs. The docs tell pilots [what runs on their PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc), and this note adds how the pieces fit together.

## At a glance

| | Runs | With no session | In a session |
| --- | --- | --- | --- |
| **On the pilot's PC** | | | |
| [Tray app](../../parts/tray-app.md) | From login | Waits for the sim, and updates Dual Input | Restarts the core if it crashes. Installs nothing |
| [Core](../../parts/architecture/core.md) | While the sim runs, or a session does | Watches what the sim is doing, serves our apps, and fetches new profiles as it starts | Runs the session |
| [Core helper](../../parts/architecture/core/helper.md) | In a session | Off, unless the pilot is binding a key or the EFB app lists sound devices | Hears the pilot's bound key and mouse, and records and plays sound |
| **In the sim** | | | |
| [Our module](../../parts/architecture/in-the-sim.md#the-module) | From the sim's start | Nothing | Moves and holds the aircraft, and draws figures and traffic, in every frame |
| [EFB app](../../parts/efb-app.md) | From the sim's start, even while the tablet is closed | Lets a pilot host or join | Shows the session, and opens the banner |
| [Banner](../../parts/efb-app/banner.md) | In each flight of a session | Off | Shows notifications |
| [Menu script](../../parts/sim/menu.md) | From the sim's menu | Says which menu page is up, and loads the aircraft a pilot picks in the EFB app | The same, and sets up a joining pilot's flight |
| [Panel bridge](how-does-our-vcockpit-js-load-the-panel-bridge.md) | In every cockpit panel | Only listens for a session | Shares presses on displays, and reads gauges |
| **On our servers** | | | |
| [Backend](../../parts/architecture/network/backend.md) | Always | | Hands out invite codes, and tells a joining PC where the crew is |
| [Relay](../../parts/architecture/network/relay.md) | Always | | Carries the session between PCs that can't connect directly |

The first three are `dualinput-desktop.exe`, `dualinput-core.exe`, and `dualinput-core-helper.exe`. Pilots know the core as the Dual Input service.

## Who decides

**The core does.** It owns everything about a session: who's in it, who flies, and what's synced. The apps show what it holds and ask it for changes, and our code in the sim does what it says. So the apps can close, and a page in the sim can reload, without the session noticing.

The tray app owns what has to work without a core: starting it, updating Dual Input, putting our files where the sim finds them, and Windows' firewall rule.

## What starts and ends each one

**The tray app** starts at login, unless the pilot turned that off. It looks for the sim every 2 seconds and [starts the core](how-does-the-tray-app-keep-the-core-running.md) with it. Quitting it ends the core too.

**The core** starts with [every run of the sim](../decisions/why-does-the-core-start-with-every-sim-run.md), session or not. [It ends itself](how-does-the-core-start-and-exit.md) once the sim has closed and no session is left. A pilot whose sim closes while the crew flies on is still in the session, so their core stays. After a crash, the tray app starts it again 2 seconds later, and [it rejoins](how-does-a-restarted-core-rejoin-its-session.md).

**The core helper** is started by the core [while something needs it](when-does-the-core-helper-run.md), which is all through a session. It ends with the core, or when nothing needs it any more.

**Our code in the sim** is loaded by the sim itself, from [our package in its Community folder](how-does-our-package-get-into-community.md):

- The module loads as the sim starts. It works only while the core keeps sending, and [stops each job](how-does-our-module-run-a-features-routine.md#how-the-core-feeds-one) a second after the core goes quiet.
- The EFB app loads with the sim's tablet, and [opens the banner](how-does-the-banners-panel-open-and-close.md) once a session's flight loads.
- The panel bridge loads with each panel of a cockpit, but [connects only in a session](../decisions/why-do-cockpit-panels-connect-only-in-a-session.md). A panel with nothing to do then disconnects again.

**A session** starts with Host or Join and [ends for a pilot](how-does-a-session-start-and-end.md) when they leave or quit. Being out of everyone's reach for 30 minutes ends it too.

## How they reach each other

```text
 tray app ──starts──► core ◄──────── internet ────────► the other pilots' cores
    ▲                 │  │  │                           (directly, or through the relay)
    │                 │  │  └──► backend, for an invite code
 EFB app ◄────────────┤  └─────► core helper
 banner, menu, panels ┤
                      └──SimConnect──► the sim, and our module in it
```

| Between | How |
| --- | --- |
| The core and our pages in the sim | [A WebSocket](how-does-a-client-talk-to-the-core.md) on the pilot's own PC. The core calls out its port inside the sim every 2 seconds, which is [how a page finds it](how-does-a-page-in-the-sim-find-and-join-the-core.md) |
| The core and the sim | SimConnect, the sim's interface for programs, with [a connection for each feature](../decisions/why-does-each-feature-have-its-own-connection-to-the-sim.md) |
| The core and our module | Blocks of memory the sim keeps for both, also through SimConnect |
| The core and the core helper | [The helper's input and output](what-crosses-the-core-helpers-pipe.md), since the core started it |
| The core and the other pilots' cores | [One encrypted connection to each](how-do-the-pilots-pcs-connect.md), direct where the two homes allow it |
| The core and the backend | HTTPS, to host or join. [No running session waits on it](../decisions/why-does-no-running-session-wait-on-the-backend.md) |
| The core and profiles.dualinput.app | HTTPS, for [new profiles](how-does-a-core-get-the-published-profiles.md) |

Nearly everything meets at the core, [so that one place sees every link](../decisions/why-does-every-link-between-our-programs-end-at-the-core.md). These don't:

- The tray app downloads updates from GitHub itself.
- The EFB app [asks the tray app](../decisions/why-does-the-efb-app-talk-to-the-tray-app-directly.md) about updates, the firewall, and starting with Windows, on a fixed port.
- The EFB app and the banner [tell each other a few things](how-does-the-banners-panel-open-and-close.md#what-the-two-pages-share) through the sim, such as that the app is on screen.
- The tools for writing profiles talk to a language server of their own, [below](#only-for-people-who-write-profiles).

## When one of them stops

| What stops | What happens |
| --- | --- |
| The core | The tray app starts it again. Meanwhile the module lets go of the aircraft, clicks on displays work again, and the EFB app says what's wrong |
| The core helper | The core starts it again after 2 seconds, and [the session goes on](../decisions/why-does-the-cores-input-and-audio-work-run-in-a-helper.md) |
| Our module | [The pilot is told to restart the sim](what-happens-when-our-module-stops.md), since nothing else can start it |
| The tray app | The core runs on. It just isn't restarted if it crashes, and no update comes |
| A page in the sim | It finds the core again by itself once it loads |
| Another pilot's connection | [It counts as lost after a few seconds](when-does-a-link-count-as-lost-and-how-does-it-come-back.md), and the core keeps trying |
| The backend | Nobody new can host or join. Sessions go on |
| The relay | Nobody new can join, and pilots connected through it lose each other. Pilots connected directly fly on |

## Only for people who write profiles

A profile says what to sync in one aircraft, and most pilots never write one. For those who do:

- **[The VS Code extension](../../parts/profile-extension.md)** starts a language server, `dualinput-profile-builder.exe serve`, which checks the profile being written and [connects to the core](how-does-the-extension-reach-the-sim.md) for live values.
- **[The MCP server](how-is-the-mcp-server-built.md)** gives an AI tool the same. The AI tool starts a launcher, which starts the server that fits the core, which starts a language server of its own.

Both end with the program that started them. The core treats a language server like any other app that connects to it.

## Our other servers

None of these is part of a flight:

- **[The submission bot](../../parts/profiles/submission-bot.md)** takes changes to profiles on Discord, at `bot.dualinput.app`.
- **[The profiles' site](../../parts/profiles/publishing.md)**, `profiles.dualinput.app`, is where each core gets profiles. A core keeps the ones it has, so an outage only delays new ones.
- **[The docs](../../parts/docs.md)** are at `docs.dualinput.app`.
- **[The status bot](../decisions/why-do-we-check-our-servers-with-a-bot-of-our-own.md)** checks the rest every 3 minutes, and shows what works at `status.dualinput.app`.

GitHub holds the releases themselves.

## History

- 2026-10-25: The tray app's window kept a core running too. Now only the sim or a session does.
- 2026-10-18: A separate small program ran from login and started the core. [The tray app does its jobs](../decisions/why-does-one-program-run-from-login.md).
