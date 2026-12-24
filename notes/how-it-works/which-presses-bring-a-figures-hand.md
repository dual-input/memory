---
title: Which presses bring a figure's hand?
about: [figures/hands]
date: 2026-11-05
code: [src/features/avatars/core/src/mouse.rs, src/features/avatars/core/src/hands.rs, src/apps/core-helper/src/input/mouse.rs, src/apps/core-helper/src/input/windows_of.rs]
---

A left press, whether tapped, held, or dragged; a right press that's quick and still; and a notch of the mouse wheel. Each brings the hand of the pilot's [figure](../../parts/figures.md) to the spot it met in the aircraft's model, as [How does Dual Input find the spot a pilot clicked?](how-does-dual-input-find-the-spot-a-pilot-clicked.md) describes, and only when the sim's main window is in front. A press that meets nothing brings no hand.

A control moved with no press at all, from a home cockpit's switch or a key, can bring the hand too, when the aircraft's profile gives that control's `location`, as [How does a profile place the figures?](how-does-a-profile-place-the-figures.md#where-a-control-is) describes.

## A left press

The hand's target is set at the press, and the hand goes at once, since the sim acts on a click at once (`LeftDown` in `on_mouse`, `src/features/avatars/core/src/mouse.rs`). While the button is held, the hand stays. A drag moves it with the cursor: inside it glides along the surface it first touched, and outside it follows the aircraft's skin ([a drag](how-does-dual-input-find-the-spot-a-pilot-clicked.md#a-drag)). The release starts the hand's way back, which [Which hand reaches, and when does it go back?](which-hand-reaches-and-when-does-it-go-back.md) describes.

## A quick right press

The sim's right button does two things: a click on some controls, and, held, a turn of the view. A view turn mustn't bring a hand, so a right press is judged at its release. It counts as a click when it came up within 300ms of going down, with the cursor moved under 5 pixels and the mouse under 20 of its own raw counts. The helper counts how far the mouse moved while the button was held, and sends it with the release.

A right click casts from the camera and cursor of its press, and its hand shows at the release, since only the release tells a click from a view turn. The hand then stays and goes back as after a left tap.

The numbers come from our test pilot's right presses in the A2A Comanche, parked: of 16, the 14 that came up within 300ms with the cursor and mouse that still put the hand where they were pressed, and the 2 that turned the view, held 395ms with 46 counts and 210ms with 34, brought none ([measured on 2026-10-03](../findings/how-does-a-click-differ-from-a-look.md#what-we-measured)).

## A wheel notch

A notch turns a knob, and most of the Baron 58P's radios and bugs are knobs. Each notch is a tap that stays on its spot 1s, rather than a click's 150ms. A notch within 600ms of the last keeps the hand where it is, so a run of notches is one reach, and the hands go home 1.5s after the last. A high-resolution wheel that turns less than a notch at a time brings the hand once its turns add up to a notch.

These times are those of our early test figures, and no test has measured how a wheel's reach looks.

## A press the sim's window didn't get

The helper hands the core the mouse only while the sim's main window is in front (`crosses` in `src/apps/core-helper/src/input/mouse.rs`). A press with another program or a popped-out display in front, or with the cursor off the main window, as on another monitor, brings no hand. Neither do a drag's moves or a right release while another window is in front.

A left release is the exception, and crosses whatever is in front. A click that takes the focus from the sim, such as one on another program's window lying over the sim's view, reads as the sim's at its press and not at its release, so the release has to cross anyway, or its hand would stay out until the next click. A hand stayed out 38s that way before. With Alt and Tab in the middle of a held press, a hand on a yoke button and one on a panel switch each let go within about 3s ([both seen in the Baron 58P](../findings/which-window-is-under-the-cursor.md#while-a-click-changes-the-window-in-front) at Providence on 2026-11-05).

What's left:

- **A click on another program's window over the sim's view** brings a hand for as long as the click, since the sim is in front at its press. A check of the window under the cursor would stop it. It wouldn't take any click from a pilot with Steam's overlay open, since Steam draws its overlay inside the sim's own window ([measured in the first of two sessions on 2026-11-11](../findings/which-window-is-under-the-cursor.md#with-steams-overlay-open)). Nothing builds the check yet.
- **A click on the sim's own menus** brings a hand toward whatever is behind the menu, for as long as the click: about 1s on the top menu bar, in the 58P ([seen on 2026-11-05](../findings/which-window-is-under-the-cursor.md#what-neither-check-can-tell)).

When the core helper itself is down, no press brings a hand, as [Why does a pilot's own core work out their figure?](../decisions/why-does-a-pilots-own-core-work-out-their-figure.md#what-it-costs-when-the-core-helper-is-down) describes.

## History

- 2026-11-05: A left release crossed only while the sim's main window was in front, like every other press, so a click that took the focus from the sim left its hand out until the next click ([seen in the Baron 58P on 2026-11-05](../findings/which-window-is-under-the-cursor.md#while-a-click-changes-the-window-in-front)).
