---
title: Dual Input's app on the sim's tablet, where pilots start a session and get ready to fly
kind: overview
name: EFB app
also: [EFB, tablet app]
date: 2026-12-17
code: [src/platform/efb-shell]
---

Pilots use Dual Input through an app on the EFB, the tablet in Microsoft Flight Simulator 2024's cockpit. Dual Input lets two pilots on two PCs fly one aircraft together, and the app is where they start a shared flight, see who's in it, and change how it works for them.

It has five tabs. Session is where a pilot hosts a flight or joins one with an invite code, and where the crew get ready to fly. Traffic and ATC audio share one pilot's AI traffic and air traffic control audio with the others. Figures is about the figures that show the other pilots, and Settings holds the rest. A button to take control of the aircraft stays below the tabs, whichever one is open.

Two smaller pieces sit beside the app. The banner is a panel in the sim that shows what a pilot needs to see while the EFB is closed, and the tray app runs in Windows.

The app is built with React and runs in Coherent GT, the sim's own browser engine, which lacks much of what a current browser supports. Its frame and the Session and Settings tabs are in `src/platform/efb-shell`, and other features add their own parts from their own folders, such as `src/features/avatars/efb` for the Figures tab.

The memory so far holds only the open work on the app. Everything else about it, such as why each screen looks and behaves as it does, is still in the project's old record, in `record/areas/interface`.
