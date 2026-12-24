---
name: The aircraft model
also: [aircraft-model, msfs-gltf, msfs-rpn, ray-cast, glTF, model.cfg, behavior XML, BVH, interior model, exterior model, cockpit model]
date: 2026-12-18
code: [src/engines/aircraft-model, src/engines/msfs-gltf, src/engines/msfs-rpn, src/engines/ray-cast]
---

The aircraft model is Dual Input's own copy of an aircraft's 3D model, read from the aircraft's files on the pilot's PC, so a figure's hand can go to the spot the pilot clicked and hold the yoke where it is.

Each PC builds it at each profile's load, from its own copy of the aircraft, and moves its parts by the aircraft's own code before a click's ray is cast into it. `tools/profile-author`, our tool for placing seats and controls' locations, uses it too.

- [How does Dual Input find an aircraft's model files?](../../notes/how-it-works/how-does-dual-input-find-an-aircrafts-model-files.md) And how the built model reaches the core's loop.
- [How does Dual Input pose an aircraft's model?](../../notes/how-it-works/how-does-dual-input-pose-an-aircrafts-model.md)
- [How does a ray meet the aircraft model?](../../notes/how-it-works/how-does-a-ray-meet-the-aircraft-model.md) And how it tells inside the aircraft from outside.
- [Why is the aircraft model four engines of our own?](../../notes/decisions/why-is-the-aircraft-model-four-engines-of-our-own.md) `msfs-gltf`, `msfs-rpn`, `ray-cast`, and `aircraft-model`.
- [Why is the model posed only from the aircraft's own code?](../../notes/decisions/why-is-the-model-posed-only-from-the-aircrafts-own-code.md)
- [What do the figures do when a PC can't read the aircraft's model?](../../notes/how-it-works/what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md) Encrypted Marketplace aircraft, modular cockpits, and streamed aircraft.
- [What are an aircraft's model files made of?](../../notes/findings/what-are-an-aircrafts-model-files-made-of.md) glTF, with layouts of the sim's own.
- [How long does an aircraft's model take to read?](../../notes/findings/how-long-does-an-aircrafts-model-take-to-read.md)

Open: [the figures can't reach in a modular aircraft's cockpit](../../notes/items/the-figures-cant-reach-in-a-modular-aircrafts-cockpit.md), and [a click on the 58P's nose gear brings no hand](../../notes/items/a-click-on-the-58ps-nose-gear-brings-no-hand.md).

The sim's calculator code, which the model runs to pose itself, is under [calculator code](../sim/calculator-code.md), and the behavior files it reads under [model behaviors](../sim/model-behaviors.md).
