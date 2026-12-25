---
title: What is Dual Input for?
about: [product]
date: 2026-12-06
rests_on: []
---

For flying one aircraft together with friends in Microsoft Flight Simulator 2024 (MSFS 2024), each on their own PC. We build it for ourselves first, and then for anyone who flies with friends, however much or little they know about computers. We agreed on that, and on the aims below, on 2026-10-02.

It also settles close calls. When two choices are otherwise even, we take the one we'd want when flying with our own friends. [Who is Dual Input designed for?](who-is-dual-input-designed-for.md) has an example.

## The aims

Not all of them are met yet, so each says where it stands.

**Nobody has to understand Dual Input to use it.** Someone who has never heard of a profile, the file that says what syncs in an aircraft, goes from installing Dual Input to flying with a friend without reading any documentation. So a screen that only makes sense after reading the docs isn't finished. Nobody new has tried this without our help yet, and the [wider release](../projects/wider-release.md) waits until someone has.

**Every aircraft we list has been flown gate to gate with Dual Input.** So a pilot can trust the list. This one doesn't hold today. It was made for a short list of aircraft whose profiles we'd write ourselves, and now [anyone can send in a profile](why-do-authors-submit-through-a-bot-instead-of-git.md). Someone has to approve it, but [an approval isn't a test](who-can-approve-a-change-to-a-profile.md#known-limits). What a pilot gets instead is a word beside each aircraft, from `experimental` to `flawless`, in which its author [says how well a crew can fly it](../how-it-works/what-does-a-profile-tell-pilots.md#maker-name-and-status). We haven't decided whether the aim should change to match.

**A session can hold any number of people.** So no design may count on there being two pilots. We promise [a crew of 25](how-many-pilots-can-a-crew-have.md), though no more than two have [flown together in the real sim](../items/fly-with-a-crew-of-three-or-more.md). Everyone aboard is crew, since [passengers](../items/passengers-in-the-cabin.md) aren't built.

**Pilots join with a code and never make an account.** So nothing in a flight may need to know who a pilot is. This holds: [joining takes the host's code](../how-it-works/how-does-a-pilot-join-a-session.md), and each pilot gets [a new random ID in every session](why-are-sessions-and-pilots-named-by-random-ids.md). Only sending in a profile takes an account, on Discord.

**A pilot in VR can use everything Dual Input offers during a flight without taking the headset off.** So whatever a pilot needs in flight has to be in the sim, on a key, or heard, and never only on the desktop. That's why [nearly everything is in one app on the cockpit's tablet](why-is-the-efb-app-dual-inputs-one-full-window.md). None of our tests has been in VR, and we know of some gaps: Windows' prompt for the firewall [opens on the desktop, behind the sim](../how-it-works/how-does-dual-input-get-its-firewall-rule.md#where-the-pilot-is-asked), and so do [a recording's folder and our Discord](what-does-the-settings-tab-hold.md#recordings).

**It's free, and takes donations.** So nothing in it may wait behind a payment, and what we pay to run it has to stay small. It is free, but neither the app nor the docs says how to donate yet.

**Every part gets the same care from its first version,** the tools only we use included. So nobody cuts corners in code, in a screen, or in its words to clean up later, because an interface allowed to drift keeps drifting.

**The first version gives up features, never design.** So a feature that comes later fits in without rebuilding what's there. [Why, and how](why-does-the-first-version-leave-out-features-but-never-design.md) is a note of its own.

## What the relay may cost

About $10 a month. The relay is a server of ours that passes a session's traffic on when two pilots' PCs can't connect directly. It's kept cheap mostly by connecting PCs directly whenever they can. If a feature needs more relay traffic to work well, it gets the traffic, and we look at the target again.

Today there's [one relay, in Frankfurt, at $4 a month](why-do-we-run-one-relay-in-frankfurt.md). Which relays a session uses is a setting on its host's PC, so that a group could run one near its own pilots one day. For now it's [a setting for developers](../how-it-works/how-are-the-pilots-settings-kept.md#the-settings-today), and no app shows it.

## History

- 2026-12-06: We wrote and looked after the profiles ourselves, for a short list of aircraft, and meant to open that to everyone after the first version. That version was finished on 2026-11-29, and a week later we designed the bot that takes profiles from anyone.
- 2026-11-20: From 2026-10-11, we aimed for relays in at least two regions, since a lossy connection to a relay far away is slow. We went down to one while Dual Input has no users.
