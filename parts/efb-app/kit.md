---
name: Kit
also: ["@dualinput/ui", UI kit, components, palette, theme, colors, msfs-tailwind, Tailwind, motion, "@dualinput/crew", "@dualinput/signature"]
date: 2026-12-18
code: [src/packages/ui, src/packages/crew, src/packages/signature]
---

The kit is our own set of React components that every screen of Dual Input draws with: the EFB app, the banner, and the tray app's window. It's the package `@dualinput/ui`, in `src/packages/ui`, and Dual Input's colors are its second entry point, `@dualinput/ui/palette`.

Why we built a kit of our own, rather than drawing with the sim's framework or someone else's components, is [a note of its own](../../notes/decisions/why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md), and so is [why it's a package in this repository](../../notes/decisions/why-is-the-kit-a-package-in-this-repository.md). Two smaller packages sit beside it: `@dualinput/crew`, the pilots' heads and the Ready button, which the EFB app and the banner both draw, and `@dualinput/signature`, the handwritten names on a profile's notes, which the bot's pages draw too.
