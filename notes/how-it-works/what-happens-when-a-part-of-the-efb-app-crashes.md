---
title: What happens when a part of the EFB app crashes?
about: [efb-app]
date: 2026-12-17
code: [src/platform/efb-shell/src/redraws.tsx, src/platform/efb-shell/src/frame.tsx, src/platform/clients/src/apps.rs, src/engines/messages/src/clients.rs]
---

The part that broke draws itself again at once, and everything around it keeps working. An error in one tab's page takes only that tab, so the header, the other tabs, and the take-control button under the tab bar stay up. An error in the window around the tabs takes the whole app, which draws itself again the same way. If the same part breaks again within 10 seconds, it shows a red box with the error and a Reload button. Each error also goes into the log of the Dual Input service, which the code calls the core, so a bug report includes it.

This applies only to the [EFB app](../../parts/efb-app.md). The [banner](../../parts/efb-app/banner.md) has no such guard (see [below](#the-banner)).

## Why it's needed

The app is drawn with React. When an error happens while React is drawing a page and nothing catches it, React takes the whole page off the screen, and nothing draws ours again until the sim restarts. A pilot met this on 2026-12-17 in preflight: the app went black with the rest of the EFB still working, and there was no Leave, no Ready, and no take control. The log had nothing about it, since a page's console goes away with the sim ([the fault](../changes/2026-12-17-the-efb-app-went-black-in-preflight.md)). [The change that added this guard](../changes/2026-12-17-a-crash-in-the-efb-app-stays-in-its-tab.md) came the same day.

## Where the guards sit

`Redraws`, in `src/platform/efb-shell/src/redraws.tsx`, is a React error boundary. `Frame`, in `src/platform/efb-shell/src/frame.tsx`, places it at two levels:

| Guard | Holds | The log calls it | Its box says |
| --- | --- | --- | --- |
| Around each tab's page | That page alone | The tab's ID, such as `session`, `traffic`, or `settings` | "This page crashed" |
| Around the whole window | The header, every tab, the tab bar, take control, and the dimming layer shown while the app reconnects | `app` | "The app crashed" |

Every tab's page stays mounted while another tab is open, so a hidden tab can crash too, and its guard handles it the same way, out of sight. A window that crashes draws its box in a bare window: the kit's root at the tablet's scale and the app's background, with no header and no tabs.

An error boundary catches only errors thrown while React draws, such as in a component's render or its effects. An error in a click handler or a timer isn't caught. It doesn't take the page off the screen either, so it needs no guard.

## The first error

1. The guard sends the error to the core's log, as described [below](#what-reaches-the-log).
2. It draws nothing in the part's place for a moment. That's the blink a pilot may see.
3. It draws the part again in a new task, through `setTimeout` with no delay. If it redrew straight away, React would count that redraw toward the 50 redraws in a row after which it gives up (React's error 185, "Maximum update depth exceeded"), which is the very loop the fault above ran into.

A redraw mounts the part anew. Anything its own components held, such as how far a page was scrolled or what was typed into a field, starts over. Anything that comes from the core arrives again, since the link to the core lives outside the app's components. When the whole window redraws, each feature's [part](how-does-a-feature-show-itself-in-the-efb-app.md) is stopped as the window goes and started again as it comes back.

## A second error within 10 seconds

The guard remembers when it last drew the part again. An error less than 10 seconds after that (`AGAIN_WITHIN`) means redrawing didn't help, so it doesn't redraw by itself. Instead it shows a red box in the part's place, with:

- its title, "This page crashed" or "The app crashed";
- the error's own words, cut at the first semicolon, since React's own errors go on after one with advice for developers;
- Reload.

Reload draws the part again and restarts the 10-second clock. If the part breaks again within 10 seconds of Reload, the box comes back at once, with no automatic redraw first. An error that comes later than 10 seconds after the last redraw counts as a first error again.

Each guard keeps its own clock, so a crash on one tab doesn't count toward another's.

## What reaches the log

Each error, the first and every later one, is sent with `clients.page-error`, a command handled by the clients crate, the part of the core that talks to Dual Input's pages. Its arguments are a `PageError` (`src/engines/messages/src/clients.rs`):

| Field | Holds |
| --- | --- |
| `part` | The guard's name: a tab's ID, or `app` |
| `error` | The error's message, in full |
| `within` | The components around the error, as React lists them, innermost first, cut to 2,000 characters, which is the innermost few dozen |

The clients crate (`page_error` in `src/platform/clients/src/apps.rs`) writes it to the log at the error level as "a part of a page crashed", with `from`, the kind of page that sent it, such as the EFB app, beside the three fields. A command whose arguments don't read is answered with an error and logs nothing. The fault of 2026-12-17 would show there as React's error 185, from the part `session`.

The page doesn't wait for an answer, and ignores a failure. So an error while the core is down or reconnecting reaches no log. The page's box still shows.

The log is the run's `log.txt`, the file a pilot sends in [a bug report](https://docs.dualinput.app/send-a-bug-report).

## What has been tried, and where

- **In a browser**, on the EFB app's development page, on 2026-12-17: with heights that never settled forced on the Session tab, and with an error thrown in the window around the tabs. Each drew itself again once, then showed its box, and came back with Reload.
- **In the core's tests**: `a_page_says_what_crashed_in_it_and_one_that_says_it_wrong_hears_so`, in `src/platform/clients/tests/clients.rs`, checks that a well-formed `clients.page-error` is answered with no error, and one missing its fields is answered with one.
- **In the sim**: not yet. The sitting of 2026-12-17, on MSFS 2024 SunRise 12.2.282174.999, tried the fix for the black app in the sim, in the C172 flight where the app had gone black, but the guard has run only in a browser.

## The banner

The banner's page, in `src/platform/banner`, has no guard. An error while it draws still takes all its cards away until the panel opens anew, as at the next flight's load or when the sim's window changes shape ([how the banner's panel opens](how-does-the-banners-panel-open-and-close.md)), and nothing of it reaches the core's log ([an item](../items/a-crash-in-the-banners-page-blanks-it.md)). The tray app's window has no guard either.

The banner's page is drawn with React and the [kit](../../parts/efb-app/kit.md) too, so it could take the same guard. `Redraws` lives in the EFB app's shell, though, and the banner's code may not import from the EFB app's code, so sharing it would mean moving it into one of the packages in `src/packages/` ([why the kit is a package](../decisions/why-is-the-kit-a-package-in-this-repository.md)).
