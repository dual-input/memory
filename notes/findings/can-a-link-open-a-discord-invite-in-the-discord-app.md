---
title: Can a link open a Discord invite in the Discord app?
about: [efb-app]
date: 2026-11-02
evidence: measured
seen_on: [Discord 1.0.9266 on Windows]
code: [src/platform/clients/src/apps.rs, src/engines/messages/src/clients.rs, src/platform/efb-shell/src/discord.ts, src/apps/core/src/edges/jobs.rs]
---

Yes: `discord:///invite/<code>` opens the invite in the pilot's Discord app, and started the app when it wasn't running. Discord documents no link of its own for an invite, so this form is what we found works, on Discord 1.0.9266 on 2026-11-02, and a later Discord may not take it.

The EFB app sends pilots to Dual Input's Discord server when they need help: "Ask on our Discord" under the [header](../decisions/why-does-the-header-show-only-what-needs-the-pilot.md)'s list of what needs the pilot, and the link in the [Settings tab](../decisions/what-does-the-settings-tab-hold.md) to send us a run's log. We wanted that to land in the Discord app, where a pilot is most likely already signed in, rather than in a browser.

## What a browser shows

Opened in a browser where nobody is signed in to Discord, our invite page shows a form to create an account, with "Log in" under it. For a pilot who has the app, that's a step they don't need.

## How Discord registers its link

The Discord app registers the `discord` scheme for the user, under `HKCU\Software\Classes\discord`, and its `shell\open\command` runs `Discord.exe --url -- "%1"`. So Windows hands any `discord:` link to the app.

## The two forms that worked

With no Discord process running, both started the app onto the invite:

- `discord:///invite/<code>`: the app's log says `transitionTo - Transitioning to /invite/<code>`, and its window title became `discord.com/invite/<code> - Discord`.
- `discord://-/invite/<code>`: the same line in the log.

The first was opened as `explorer discord:///invite/<code>`, which is how Dual Input opens a link too.

## What's unmeasured

- Whether a normal browser, given the https invite, hands off to a running Discord app by itself. The browser we read the page in is cut off from the rest of the PC, so it couldn't show that.
- A Discord app that's already running when the link comes, and any version but 1.0.9266.

## What Dual Input does with it

A page in the sim can't open anything outside the sim, so the EFB app asks the core, Dual Input's program on the pilot's PC: `openDiscord` sends the command `clients.open-discord` with no arguments, and toasts "Opening our Discord" or "Couldn't open our Discord" (`src/platform/efb-shell/src/discord.ts`). The core holds both links itself, `DISCORD_INVITE` and `DISCORD_APP_INVITE` in `src/engines/messages/src/clients.rs`, since any add-on's page in the sim can send a command, and a core that opened whatever link it was sent would open anything for any of them.

`open_discord` (`src/platform/clients/src/apps.rs`) runs a job that opens `DISCORD_APP_INVITE`, `discord:///invite/<code>`, when the registry names a program for the `discord` scheme and that program's file is on the PC, and otherwise the https invite (`link_program` in `src/apps/core/src/edges/jobs.rs`). The file has to exist since a scheme's entry can outlive an uninstalled app, and a scheme with no program brings up Windows' dialog asking for one, over the sim.
