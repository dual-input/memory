---
title: Why is Dual Input not signed?
about: [tray-app]
date: 2026-10-18
rests_on: []
code: [tools/lib/release.ts, src/apps/desktop/src/jobs/updates.rs]
---

Because a signature costs money every month, about $10 at the least, and v1 can do without one. Windows warns a pilot who installs an unsigned program, and flight sim pilots are used to tools that ask more of them than a click past a warning. So we left signing out of v1, on 2026-10-18.

A signed program carries proof of who published it, from a company Windows trusts to have checked. Ours carries none: not the installer, Setup.exe, nor the programs it installs, such as the tray app, which runs from login and brings the updates.

## What a signature would give

- **A publisher's name** in Windows' prompts, where ours says the publisher is unknown.
- **A reputation that carries over.** SmartScreen, the part of Windows that warns about downloaded programs, trusts a program more as more people run it. A signer's reputation passes to their next release. Without a signature, every release starts from zero, and gaining trust can take several weeks and hundreds of installs (documented, [SmartScreen reputation](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)).
- **A way past Smart App Control,** a stricter check that some Windows 11 PCs have on. When it can't tell whether a program is safe, it lets a signed one run (documented, [Smart App Control](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/overview)).

## What it would cost

Prices and terms as of 2026-10-18 (documented, [code signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options)):

| | Price | Who can have it |
| --- | --- | --- |
| Azure Artifact Signing, Microsoft's own service | About $10 a month | Organizations in the USA, Canada, the EU, and the UK. Individuals only in the USA and Canada |
| An OV certificate, for which a company checks who the publisher is | $150 to $300 a year | Sold worldwide |

An EV certificate, the kind with a stricter check, no longer gets a program past SmartScreen's warning (documented, [SmartScreen reputation](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)), so we didn't price one.

## What a pilot meets without one

| | What happens | What the pilot can do |
| --- | --- | --- |
| **SmartScreen,** at the first install | "Windows protected your PC" | Click More info, then Run anyway. On a PC an organization manages, its rules can take that choice away |
| **Smart App Control,** on some PCs with Windows 11 22H2 or later | It checks every program as it runs, so each update too, and blocks an unsigned one it doesn't know to be safe | Turn it off for the whole PC, since it takes no exception for one app |
| **An antivirus** | It's likelier to flag an unsigned program (documented, [Velopack's FAQ](https://docs.velopack.io/troubleshooting/faq)), and may move it into quarantine. Dual Input then doesn't start, or doesn't update, and can't tell us | Restore the file, and allow Dual Input's folder, `%LOCALAPPDATA%\DualInput\` |

The docs tell pilots all three, in [Install Dual Input](https://docs.dualinput.app/pilots/install-dual-input).

**Updates probably never meet SmartScreen.** It looks at files that carry Windows' mark for something downloaded from the internet, which a browser adds. The tray app downloads updates itself, and adds no such mark (unverified).

**Smart App Control is the one that can shut a pilot out.** It has three states: off, on, and evaluating, in which it blocks nothing while Windows decides whether to turn it on. Recent Windows updates let a pilot turn it back on later without reinstalling Windows (documented, [Microsoft's FAQ](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions)). It isn't only our problem: some pilots have had it block [a file of the sim's own](https://forums.flightsimulator.com/t/coherentgtcore-dll-blocked-by-smart-app-control/755051).

To see a PC's state, read `VerifiedAndReputablePolicyState` under `HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy`: 0 is off, 1 is on, and 2 is evaluating.

## What vouches for an update instead

[Updates install by themselves](../how-it-works/how-does-an-update-arrive.md), so something other than a signature has to stand behind them:

- **Where it comes from.** The tray app takes releases only from our GitHub repository, over HTTPS, unless [a developer's setting](../how-it-works/how-does-an-update-arrive.md#for-a-developer) on that PC names another place.
- **The file's size and SHA-256,** a fingerprint of its contents. Both are listed in the release, and Velopack, our installer, compares them after the download. It checks no signature (read in velopack 1.2.161, `src/lib-rust/src/manager.rs`).
- **How a release is made.** The job that builds one can't write to our repository. The result goes up as a draft, which pilots' PCs don't see, and is checked before it's published.

The fingerprint catches a damaged download. It wouldn't catch a release published by someone who had got into our GitHub account, since they could replace the fingerprint along with the file (inference). What a pilot trusts, in the end, is that account.

Tauri's updater, the runner-up when we chose Velopack, would have checked each update against a key of ours ([why Velopack](why-does-dual-input-install-with-velopack.md#what-it-was-chosen-over)).

## What isn't known

- **How many pilots have Smart App Control on.** Reports of blocked installs would be the first sign.
- **What it does with Dual Input.** It's off on our development machine, so we've never seen it block us. A PC with it on would show both the install and an update.

The facts here were gathered on 2026-10-18, in `experiments/areas/install/results/2026-10-18-windows-and-msfs-facts.txt`.
