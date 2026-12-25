---
title: Where does a pilot's figure sit or stand?
about: [figures]
date: 2026-12-06
code: [src/features/avatars/core/src/sim.rs, src/features/avatars/core/src/seats.rs, src/features/avatars/core/src/crew.rs]
---

Where their camera is. Inside the aircraft, a pilot's figure sits in the seat their camera has moved into, or with their camera in no seat, it's a head floating where the camera is. Once they get out and walk around, it stands where the sim's own character for them, the avatar, stands. Dual Input never moves a pilot: they go to a seat themselves, with the sim's camera or an add-on such as ChasePlane, and their PC's core, Dual Input's main program, works out which seat that is.

The core works this out at each reading of the camera, which the routine `Camera`, in Dual Input's module inside the sim, reads each frame. [The sim's camera](../../parts/sim/camera.md) says why it's read there. The result is the body of the pose the PC sends the crew, `Seated`, `Head`, or `OnFoot`, which [What does a pilot's PC send for their figure?](what-does-a-pilots-pc-send-for-their-figure.md) describes. The seats themselves, each with its eye and its `take_radius`, come from the aircraft's profile, as [How does a profile place the figures?](how-does-a-profile-place-the-figures.md) says.

## On foot or in the aircraft

The sim tells: `E:IS AVATAR` on the pilot's object turns on when they get out and off when they sit down, swapping with `E:IS AIRCRAFT` ([seen in the Cessna C152 on 2026-10-02](../findings/what-does-the-sim-report-of-the-pilots-avatar.md#is-the-pilot-on-foot)). The core watches it (`values_read` in `sim.rs`).

**On foot**, the pilot holds no seat, and their figure stands at the avatar's place, read each frame from the avatar's own object, `SIMCONNECT_OBJECT_ID_USER_AVATAR`: its latitude, longitude, altitude, facing, and whether it crouches. The core sends none of it until that object has answered once, so a pose on foot never goes out at latitude 0, longitude 0. Here the core takes the camera in the world's frame, which a click on foot needs.

**In the aircraft**, the core takes the camera in the aircraft's frame, and asks next whether it's inside the aircraft or out in an outside view, such as a chase view behind the tail.

## Inside the aircraft or outside it

The camera is inside while it's within the box around the aircraft's interior model, Dual Input's copy of its cockpit in 3D (`camera_inside` in `src/features/avatars/core/src/lib.rs`). On a PC that can't read the model, it's inside while it's within the box around every seat's eye grown by 1m, and with a profile that has no seats either, the camera always counts as inside. [What do the figures do when a PC can't read the aircraft's model?](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md) has what that costs.

**Inside**, the camera takes a seat, keeps the one it has, or makes the figure a head at the camera:

- **Taking a seat.** Of the seats whose `take_radius` holds the camera, the one whose eye is nearest takes it (`take` in `seats.rs`). So where two seats' radii overlap, the border runs halfway between their eyes. [Why does the nearest eye take a seat?](../decisions/why-does-the-nearest-eye-take-a-seat.md) explains the rule. The nearest seat is the only one the camera can take: if another figure holds it, the camera takes none, even inside a free seat's radius farther off.
- **Keeping it.** A seat has no radius for leaving. A pilot keeps their seat until their camera takes another, they get out, or their camera moves more than 0.8m behind the seat's hip along the way the seat faces, a constant (`keeps`). So a pilot can lean far forward to the panel and stay seated. The 0.8m has to keep them seated in the aircraft's close-up views too. The Baron 58P's eight instrument views sit 0.35m to 0.77m from the nearer seat's eye, and the farthest back of them, `EmergencyGearExtension`, 0.58m behind the pilot's, while its view of the cabin, `CabinForward`, is about 2m behind (read in bksq-aircraft-baronpro 0.1.1, `cameras.cfg`). Moving their camera into another seat's radius, nearer that seat's eye, takes that seat instead, if it's free.
- **In no seat**, the figure is a head at the camera, looking where it looks, as when a pilot walks back down the cabin.

**Outside**, in an outside view, a pilot who holds a seat keeps it, and their figure sits there with its head at the seat's eye, looking forward, since the camera isn't where they sit. A pilot with no seat keeps the figure they had.

That's how it went in the Baron 58P at Providence on 2026-11-05: in a chase view the figure kept the pilot's seat, and with the camera moved back into the cabin it became a head (seen in the sim, from the order the user went through the views, with no raw result kept).

The same holds on a PC whose aircraft follows the pilot flying's. Following a stand-in aircraft in flight, the eye the pilot's pose carried stayed within 1.7cm of where it had sat at the stand at 85 m/s, and within 3.0cm at 130 m/s, so the pilot kept their seat ([measured on 2026-11-17](../findings/where-does-the-camera-read-on-a-following-pc.md#what-dual-input-does), in the Baron 58P).

## Two pilots in one seat

Each core decides its own pilot's seat, and learns of the others' from their poses, so two pilots whose cameras reach one seat within a pose's trip between their PCs can both take it. Both sims starting in the pilot's seat would make it likely, though no run has shown it.

When a pose arrives that names the seat this pilot holds, their core settles it by a rule both cores share (`keeps_against` in `seats.rs`): the pilot flying keeps the seat, or with neither flying, the pilot with the lower ID. If this pilot loses, their core gives the seat up at once, and their figure becomes a head at their camera until they move to a free seat. The other core keeps it, so the two always agree.

## A seat another figure holds

A seat that another figure's newest pose names is held, and no camera takes it. While this pilot's camera sits in it anyway, which is when the held seat is the nearest one whose radius holds the camera:

- the figure sitting there hides on this pilot's PC, so it isn't drawn across their view;
- a notification says "This seat is taken", with the head of the pilot who holds it, and it goes once the camera leaves (`seat_held` in `crew.rs`).

The pilot's own figure is then a head at their camera, or stays in the seat they held before.

Getting ready doesn't wait for a seat: a pilot can say they're ready to fly from any seat, or from none.

## History

- 2026-12-06: With no model and no seats to read, no camera counted as inside. A pilot back from a walkaround stayed a figure on foot for the rest of the flight, standing where the sim had left their avatar and moving with the aircraft. In two PCs' flights in a C172 the sim streams, on 2026-12-05, the user's own figure stood 1.8m ahead of their eye, and the crew member's 16.4m off the aircraft's right side, where preflight's freeze had held their avatar ([found from both PCs' recordings](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#when-the-pilot-sits-back-down)). Now every camera counts as inside there, and a figure is a head at the camera. Back in the seat after a walkaround, the user alone saw no figure in front of their camera, in the cockpit or in a chase view ([seen alone at the sim](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#when-the-pilot-sits-back-down) in another streamed C172, the C172SP Classic Passengers, on 2026-12-06). What the crew member's PC shows is still to check, in [Go over the figures in the sim](../items/go-over-the-figures-in-the-sim.md).
- 2026-11-17: The core read the camera through SimConnect, the sim's interface for outside programs. On a PC following in flight, that read landed one frame of travel, 1m to 3m, behind the seat's eye, so the following pilot lost their seat and the crew saw them as a head in the cabin ([found from both PCs' recordings](../findings/where-does-the-camera-read-on-a-following-pc.md#how-it-showed) of a flight in the Baron 58P on 2026-11-11). The camera has since been read in Dual Input's module.
- 2026-10-31: The notification named the free seats. It says only that the seat is taken, since a profile can list any number of seats.
