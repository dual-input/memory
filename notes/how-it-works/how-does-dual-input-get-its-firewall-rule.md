---
title: How does Dual Input get its firewall rule?
about: [tray-app, architecture/network]
date: 2026-11-12
code: [src/apps/desktop/src/jobs/firewall.rs, src/apps/desktop/src/jobs.rs, src/apps/desktop/src/main.rs, src/apps/desktop/src/screens.rs, src/platform/desktop-shell/src/welcome.tsx, src/platform/efb-shell/src/header/issues.tsx]
---

The pilot clicks Add the rule in the window that opens after an install, and says yes to Windows' administrator prompt. The tray app, the small Windows program that runs from login, then adds one rule to Windows Firewall, which lets other pilots' PCs connect to this one. A pilot who declines can still fly, and the EFB app, Dual Input's app on the tablet in the sim's cockpit, offers the rule again.

## Why it's needed

Two pilots' PCs connect [straight to each other when they can](how-do-the-pilots-pcs-connect.md#direct-or-through-the-relay), and through our relay server when they can't. The connection runs over UDP between the two cores, the programs that run the shared flight on each PC.

By default, Windows Firewall drops whatever arrives at a PC unless a rule allows it, or it answers something that PC sent (documented, [Windows Firewall from the command line](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-with-command-line)). The rule makes sure that another pilot's first packets get in.

## The rule

| | |
| --- | --- |
| Name | Dual Input |
| Direction | Inbound |
| Action | Allow |
| Program | The core, by its full path: `%LOCALAPPDATA%\DualInput\current\dualinput-core.exe`, written out |
| Protocol | UDP, on any port |
| Networks | All of Windows' network profiles: domain, private, and public |

Nothing else of ours has a rule. The core also runs a server for our own apps, but it [listens only inside the PC](../decisions/why-does-nothing-reach-the-core-from-beyond-the-pc.md).

## How it's added

1. The pilot clicks Add the rule in the welcome, or Fix in the EFB app.
2. The tray app starts a second copy of itself, `dualinput-desktop.exe --fix-firewall`, and asks Windows to run it as an administrator. That brings up the one prompt.
3. The copy deletes every inbound rule that blocks the core. Then it adds ours, unless an enabled rule already allows the core UDP, and exits.
4. The tray app reads the rules again, and the welcome and the EFB app show what it found.

If the pilot declines the prompt, nothing changes. Adding the rule took 0.2 seconds (measured on our development machine, 2026-11-10, `experiments/areas/install/results/2026-11-10-release-cases.txt`).

Windows deletes a rule by its name, and several rules can share one. So the copy first gives each block rule a name of its own, and can't delete some other program's rule by mistake.

## Why Windows' own prompt won't do

When a program with no rule starts listening, Windows can ask the user whether to allow it. We don't rely on that, because the answer can leave things worse than no rule (documented, [Windows Firewall rules](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules)):

- **For a pilot who isn't an administrator,** Windows adds rules that block the program, whatever they click.
- **For an administrator,** saying no or closing the prompt does the same.
- **A block rule wins over an allow rule,** so adding ours beside it wouldn't help. The block rule has to go first.

Our development machine had such block rules for three other flight sim programs, and no rule allowing any of them (2026-10-18, `experiments/areas/install/results/2026-10-18-windows-and-msfs-facts.txt`).

Setup.exe can't add the rule either. It [installs without an administrator](how-does-dual-input-install.md), and the code it runs for us [may show no window](../decisions/why-does-dual-input-install-with-velopack.md#what-it-costs-us).

## How it knows the rule is there

The tray app reads Windows' own list of rules, which needs no administrator, and keeps those that are inbound, enabled, and name the core's path, in any letter case (`judge` in `firewall.rs`). The rule counts as there if one of them allows UDP or any protocol, and none of them blocks. A block rule counts whatever its protocol, so one for TCP alone shows the warning too.

- **When it reads:** at each start of the tray app, before the welcome opens on a first run, and after each fix. Not in between, so a rule deleted while the tray app runs is missed until its next start (from the code).
- **If the rules can't be read,** it goes on with what it last knew, which is at first that the rule is there. So a failed read never shows a false warning, but it can hide a true one. The error goes in the tray app's log, `%APPDATA%\DualInput\app\desktop.log`.

## Where the pilot is asked

- **In the welcome,** the window that opens after an install, [as its first step](../decisions/what-does-the-welcome-show-a-new-pilot.md#the-firewall-step). The step is skipped if the rule is there.
- **In the EFB app's header,** as "Windows Firewall is blocking Dual Input", with Fix ([the header](../decisions/why-does-the-header-show-only-what-needs-the-pilot.md#the-pill-and-its-rows)). It's red outside a session and amber in one. Windows' prompt then opens on the desktop, behind the sim, where a pilot in VR can't see it.

The core never waits for the rule. If it did, a pilot who left the welcome open would find Dual Input dead in the sim.

## Without the rule

The crew can still fly, through our relay if no direct connection can be made, with more latency. The docs tell pilots how to see which one they have, in [Direct vs. Relay](https://docs.dualinput.app/pilots/direct-vs-relay). Those docs also cover security suites with a firewall of their own, which our rule does nothing for.

One session has run on a PC without it, over the internet, on 2026-11-12. The pilot had clicked Not now in the welcome. They saw no prompt from Windows as the session opened. The EFB app's header showed the warning, and Fix, through one administrator prompt, cleared it. All of that is by the pilot's own account, since the logs we kept from the session say nothing of the firewall. That session's servers were reached in a way that [kept it on the relay](../findings/does-a-following-aircraft-move-smoothly-between-two-real-pcs.md#how-it-was-set-up) with or without a rule, so it says nothing about whether the rule makes a connection direct.

## How long it lasts

- **Through updates.** The core keeps its path from release to release, and the rule still matched after an update (measured 2026-11-10).
- **Through an uninstall,** which [leaves it behind](what-does-uninstalling-take-away.md#what-stays). When we installed again, the welcome skipped its firewall step and no prompt showed (2026-11-10).
- **Not for a developer's build.** Its core runs from another path, so it needs a rule of its own.

## What isn't known

- **Whether a direct connection works without the rule.** It may, since both PCs send first when they [look for a direct path](how-do-the-pilots-pcs-connect.md#direct-or-through-the-relay), and Windows lets answers in (inference). Two PCs on two home networks, one of them without the rule, would show it.
- **Why Windows didn't ask on 2026-11-12,** and whether it does on other PCs. Microsoft's pages don't say whether a program that listens only over UDP, as the core does for other pilots, brings the prompt up at all.
- **Whether deleting block rules works.** That code has never run against a real one. Declining Windows' own prompt, wherever it does show, and then clicking Fix would settle it.
- **Whether a block rule stops answers too,** and not only what arrives unasked.

## History

- 2026-11-10: The administrator prompt was to come up at once on the first run, before any core started, with nothing said first about why.
- 2026-10-18: The installer was to add the rule, and the core to look for it.
