---
title: What does the welcome show a new pilot?
about: [tray-app]
date: 2026-11-10
rests_on: [what-does-the-tray-app-cost-a-pc]
code: [src/platform/desktop-shell/src/welcome.tsx, src/platform/desktop-shell/dev/welcome.tsx, src/apps/desktop/src/main.rs, src/apps/desktop/src/screens.rs, src/apps/desktop/src/jobs.rs]
---

A greeting, then three short steps: why Windows will ask about the firewall, what Dual Input keeps running on the PC, and where to find it in the sim. The welcome is the small window that opens by itself right after [an install](../how-it-works/how-does-dual-input-install.md). It belongs to the tray app, the Dual Input program that runs from login as an icon in the Windows tray.

The docs show it to pilots in [Install Dual Input](https://docs.dualinput.app/pilots/install-dual-input).

## The steps

"Welcome to Dual Input" fades after about two seconds. Each step then has a picture, a heading, a line or two, and a button.

| Heading | The picture | What it says | Buttons |
| --- | --- | --- | --- |
| **Let other pilots reach you** | Two PCs joined by a line, with a shield on it | "Dual Input adds a Windows Firewall rule so other pilots can connect to you directly. Windows will ask for your permission." | Not now, Add the rule |
| **Dual Input lives in your tray** | The corner of the taskbar, with our icon among the hidden ones | "It starts with Windows and gets everything ready every time you start the sim. In the background, it uses about 5 MB of memory and practically no CPU." | Next |
| **Fly from the EFB** | The Tab key, and our app's icon as the sim draws it | "In the sim, press Tab, then open Dual Input. It works at the world map and in any flight." Below that: "Don't see it? Restart the sim." | Done |

### The firewall step

It shows only if the [firewall rule](../how-it-works/how-does-dual-input-get-its-firewall-rule.md) is missing or blocked as the welcome opens. After a reinstall, the old rule is usually still there, so the pilot gets two steps.

- **Add the rule** brings up Windows' administrator prompt. The button says "Waiting for Windows" until the pilot answers, and the welcome moves on by itself once the rule is in.
- **If the pilot declines,** the shield turns amber, and the step adds: "Windows didn't add the rule. You can still connect through our relay servers, but with more latency." The button becomes Try again.
- **Not now** goes on without the rule. The EFB app's header [offers it again](why-does-the-header-show-only-what-needs-the-pilot.md), so nobody has to turn Windows down to get past this step.

If the tray app can't read Windows' rules, it leaves the step out, as if the rule were there. The EFB app offers the rule once a later read, such as at the tray app's next start, finds it missing.

## When it shows

After every run of Setup.exe, a reinstall's too, and never after an update or an ordinary start. Velopack, our installer, tells the tray app that it's the first run. A welcome that's closed early doesn't come back.

## Why these three, and why it ends at the EFB

- **The firewall** comes first, so that Windows' prompt comes when the pilot asked for it, and they know what it's for.
- **The tray** answers what a pilot may wonder on finding a new program that starts with Windows: why it's there, and what it takes. The 5 MB is [measured](../findings/what-does-the-tray-app-cost-a-pc.md).
- **The EFB** comes last because everything a pilot flies with is there. [The EFB app is Dual Input's one full window](why-is-the-efb-app-dual-inputs-one-full-window.md), so the last thing the welcome does is send them to it.

It has no title bar and no close button, since three short steps ask little. Alt+F4 or the taskbar still close it. It's 400 by 344 pixels on every step, so nothing jumps, and it moves when dragged by anything but a button.

## What it leaves out

- **A screen for a sim that has never run.** Until then there's [no Community folder to find](../how-it-works/how-does-our-package-get-into-community.md#how-it-finds-the-folder) for our add-on. Almost nobody would ever see such a screen, and we'd easily forget to keep it working. "Don't see it? Restart the sim." covers it, along with the likelier case, an install while the sim was running.
- **The pilot's name and color.** The EFB app [asks for those](why-does-first-time-setup-ask-only-for-a-name-and-color.md) the first time it's opened.
- **Settings.** They're in the EFB app too.
- **Holding anything back.** The core, the program that runs the shared flight, starts with the sim whether or not the pilot has finished. If it waited for the firewall step, a welcome left open would leave Dual Input dead in the sim.

## In the code

`welcome.tsx` draws it, and `node tools/dev.ts welcome` shows every state in a browser, with a stand-in for Windows' answer. To see the real one again without a reinstall, start an installed tray app with the environment variable `VELOPACK_FIRSTRUN` set, which is how Velopack tells it about a first run (read in velopack 1.2.161; whether it works in a development build isn't known). `main.rs` reads the firewall's rules before it opens the window, because the welcome picks its steps from the first thing it reads. `ask` in `screens.rs` marks the rule as being added before the prompt appears. The welcome takes the pilot to have declined only from what it reads after the click: the mark gone, and the rule still missing.

## History

- 2026-11-10: Windows' prompt was to come up at once on the first run, before anything had said why, and no core was to start until it was answered. Until the welcome was designed, the window showed only a heading, one line, and Dismiss.
- 2026-11-10: In the first release we installed, the step said "Windows didn't add the rule" while the prompt was still up, because it judged by what it had read before the click. The fixed one waited through the prompt, moved on after a yes, and said so after a no (tried on our development machine; `experiments/areas/install/results/2026-11-10-release-cases.txt` has the tray app's log of the prompts, but not what the welcome showed).
