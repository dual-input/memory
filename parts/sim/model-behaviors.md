---
name: Model behaviors
also: [behaviors, component, component path, template, ModelBehaviorDefs, Asobo_EX1, behaviors debugger, attachment, "O:", XML]
date: 2026-12-17
---

Model behaviors are the code that makes an aircraft's cockpit work: what each button, switch, and lever does when it's clicked, how it moves, and what sound it plays. Aircraft makers write them in XML files, mostly by filling in templates Asobo provides.

## Models and components

An aircraft is drawn from one or more models, such as its interior and its exterior. An aircraft built the MSFS 2024 way, such as the C172 Classic, also mounts attachments, separate models such as a clock or a GPS, each named in the aircraft's `attached_objects.cfg`, sometimes with an alias. An aircraft of the older MSFS 2020 kind, such as the Black Square Baron 58P, mounts no attachments: its cockpit is a single interior model.

Each model is made of components, which nest inside each other in the XML as `<Component>` elements. A component's path lists them from the outside in, such as `CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON` for the C172 clock's OAT button. The sim's Developer Mode has a behaviors debugger that shows each component's path and code. [Where do a model's component paths come from?](../../notes/findings/where-do-a-models-component-paths-come-from.md)

## Templates

Asobo's templates are in the SDK's and the sim's `ModelBehaviorDefs` folders, in two sets that aren't to be mixed: `Asobo` for MSFS 2020 and `Asobo_EX1` for MSFS 2024. A component built from one, such as `ASOBO_GT_Push_Button` or `ASOBO_GT_Switch_3States`, behaves as every other built from it, so a finding about a template holds for many aircraft. Third-party aircraft use them too: the Baron's weather radar range buttons are `ASOBO_GT_Push_Button`.

- [Why does a switch spring back after it's set from outside?](../../notes/findings/why-does-a-switch-spring-back-after-its-set-from-outside.md) The template for momentary switches springs them back unless a variable says they're held.
- [How do aircraft mark and move their yokes and sticks?](../../notes/findings/how-do-aircraft-mark-and-move-their-yokes-and-sticks.md) With the same few node names, and animations of their own.
- [Can a write play a button's press and click?](../../notes/findings/can-a-write-play-a-buttons-press-and-click.md) The push button templates play both from one variable.

## Components' own variables

A component keeps its own state in `O:` [variables](variables.md), which exist only inside it: a button's `O:_ButtonAnimVar`, how far it's pressed, or a momentary switch's `O:XMLVAR_MomentarySwitch_IsHeld`. Templates also keep state in `Z:` and `L:` variables, which belong to the whole aircraft or the whole sim.

- [How does a program reach one component's variable?](../../notes/findings/how-does-a-program-reach-one-components-variable.md) Through SimConnect, by the component's path.
- [What is a `Z:` variable?](../../notes/findings/what-is-a-z-variable.md) MSFS 2024's templates keep much of their state in them.
