---
title: How are the pictures of our apps made?
about: [docs, architecture/building]
date: 2026-12-14
code: [tools/screenshots.ts, tools/screenshots, tools/lib/dev-pages.ts, docs/screenshots, src/platform/efb-shell/dev, src/platform/banner/dev, src/platform/desktop-shell/dev, src/apps/profile-extension/dev, src/bot/pages/dev/discord.tsx, src/docs-site/lib/shots.ts, src/docs-site/prepare.ts, src/docs-site/components/shot.tsx]
---

By a program, never by hand. `node tools/screenshots.ts` opens each of our apps' screens in a browser, puts it in one situation after another with made-up pilots, and saves a picture of each in `docs/screenshots/`. The docs show those pictures. An unchanged screen gives exactly the same file again, so after a run, Git lists only the screens that changed.

## Take them again

Run it after you change how a screen looks, and commit what it wrote. Nothing runs it for you, neither GitHub's checks nor `tools/check.ts`, so a picture is only as current as the last run for its page.

```sh
node tools/screenshots.ts                              # everything
node tools/screenshots.ts efb                          # one page
node tools/screenshots.ts efb james-flying preflight   # some of a page's scenes
node tools/screenshots.ts banner "Summary: settling"   # a scene that goes by a name
```

It needs `npm ci` and Edge, which comes with Windows, but no sim, and none of our programs running. A full run of 103 pictures took about 27 seconds (measured 2026-11-21), and there are more than 200 now.

Look at each picture Git lists. One you didn't expect means your change reached further than you thought.

- **A run of a whole page deletes the pictures of scenes that are gone,** and prints each one, since a docs page may still show it.
- **Every run writes `docs/screenshots/README.md` again,** a gallery of every scene with its file's name. A scene with a broken image there has never had its picture taken.
- **Every run also draws the social preview,** the picture GitHub shows for a link to our repository. If it changed, [a person uploads it](how-are-our-icons-and-the-installers-splash-drawn.md#what-a-person-uploads).

## Where they come from

From our dev pages, the ones we build the screens on: `node tools/dev.ts efb` opens the same page for you to look at. All but the Discord one run the app's real code on a stand-in for the program behind it, such as the core, which does a session's work. Each page has a list of **scenes**, each a situation someone may want to see, such as the link to the pilot flying being lost. All its pilots are made up, so no picture shows a real pilot's data.

| Page | What it shows | Its scenes are in |
| --- | --- | --- |
| `efb` | The EFB app, our app on the sim's tablet | `src/platform/efb-shell/dev/stand-in.ts` |
| `banner` | The banner, our cards over the cockpit | `src/platform/banner/dev/stand-in.ts` |
| `desktop` | The tray app's window | `src/platform/desktop-shell/dev/main.tsx` |
| `welcome` | What a pilot sees after installing | `src/platform/desktop-shell/dev/welcome.tsx` |
| `profile-extension` | The profile extension, inside a drawing of VS Code's window | `src/apps/profile-extension/dev/scenes.ts` |
| `discord` | A drawing of a post the submission bot makes on Discord | `src/bot/pages/dev/discord.tsx` |

The Discord post is a drawing so that nothing of a real server is in it (user, 2026-12-14). Its words are copied from the bot's, so when the bot's change, change them there too.

**What it can't picture** is anything no dev page draws: the cockpit, the sim's own screens, and the installer. The docs show the sim with `<Photo>`, from screenshots a person took, in `docs/photos/`.

**The pictures are Edge's drawing.** The sim draws the EFB app and the banner with a browser of its own, Coherent GT, which can differ. To see that one's drawing, use `node tools/dev.ts`, whose window [matches the sim closely](../findings/how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md).

## Add a picture

1. **Add a scene** to the page's file in the table above. It says what the stand-in tells the app.
2. **Look at it** with `node tools/dev.ts <page>`. A page with more than one scene has a button for each beside the app.
3. **Take it** with `node tools/screenshots.ts <page> <scene>`.
4. **Show it** on a docs page: `<Shot scene="efb/james-flying" alt="…" />`.

What a scene is called decides its file's name, which docs pages link by:

- **In `efb`, `profile-extension`, and `discord`,** a scene has an ID, such as `james-link-lost`, and beside it a label for people. The label can change. The ID can't, without breaking the docs that show it (user, 2026-11-25).
- **In the others,** the name is all there is. "Quit, sim running" becomes `quit-sim-running.png`, so a new name moves the file.

The EFB app's scenes can say more, in the same file:

| In | Says |
| --- | --- |
| `NAVIGATOR` | Where its button goes. A scene missing here gets no picture, and the dev page logs an error that names it |
| `SCENE_TABS` | Which tab it opens, if not the Session tab |
| `SCENE_PRESSES` | A button to press first, for a picture of what it opens or folds |
| `SCENE_TIMES` | How long it runs before its picture, if 5 seconds is too soon |

**A new page** goes in `DEV_PAGES` in `tools/lib/dev-pages.ts` and in `PAGES` in `tools/screenshots.ts`. It has to start on the scene its address names, as `?scene=preflight`, and put its `scenes` and the element to picture, `shot`, on `window.DUALINPUT_DEV`.

## The layout file beside each picture

`before-a-session.json` says where everything with a name is in `before-a-session.png`:

```text
{ "width": 1074, "height": 1518, "scale": 2, "elements": [
  {"role":"button","label":"Host a session","x":83,"y":353,"width":908,"height":83},
  ...
```

It's there so that a docs page can crop to one element by its name, and never by numbers that go wrong when the screen changes:

```text
<Shot scene="efb/before-a-session" focus='button "Host a session"' alt="…" />
```

If the button is renamed and the pictures are taken again, the docs site refuses to build, and names the buttons it did find. GitHub [builds the site only after a merge](what-does-ci-run.md#what-it-skips), so after a label changes, run `npm run build --workspace @dualinput/docs-site` yourself.

The names and roles are the ones a screen reader gets, from Edge's accessibility tree. So an icon button with no `aria-label` isn't in the file, and no page can crop to it. Neither is anything hidden or scrolled out of view. Positions are in the picture's own pixels, two for each of the page's. If two things on a screen have the same role and name, both are in the file, and a page can crop only to the first. Nothing says so when it does (from the code).

`docs/AGENTS.md` lists everything else `<Shot>` can do, such as drawing a ring around an element.

## Light copies

The docs site has a dark and a light theme. VS Code and Discord do too, so a picture of either has a second one, `<scene>.light.png` with its own layout file, and the site shows the one that fits (user, 2026-12-14). Our own apps have no light theme, so their pictures stay dark on a light page.

Only scenes that a docs page shows get a light copy. The tool finds them by reading the `<Shot>` tags in `docs/`. So **after you add a `<Shot>` of the profile extension, run the tool for that scene,** or readers in the light theme get the dark picture. A run of the whole page deletes the light copies no page shows any more.

The site crops both the same way, and refuses to build if their sizes differ. Taking that scene again fixes it.

## What's held still

A picture has to change only when its screen does. With only the clock paused, 13 of 103 pictures changed on a second run. With all of this held, three full runs in a row changed nothing (measured 2026-11-21):

| What would differ | What the tool does |
| --- | --- |
| The time | Pauses the page's clock at one date, then steps it through 5 seconds, 100ms at a time |
| How far React, which draws our screens, has got | React works outside that clock. So after each step, the page queues three tasks of its own, which run once React's are done |
| Fonts | Loads them all before the clock starts |
| Animations and transitions | Ends them at once, since they run on the browser's time |
| The standing figure in the EFB app | Asks the dev page to hold it still, with `&still` in the address. At rest it takes a new pose only every 150ms, and the picture caught a different one each time |
| Drawing on the graphics card | Has Edge draw in software. The card's colors came out a shade apart from run to run |
| The colored edges Windows gives text | Smooths text in gray |
| Anything left | Takes the picture again until two in a row match, and fails after 10 tries, naming the scene |

If a second run changes a picture, look for something on the page that none of these holds. Chance is one: nothing here holds `Math.random`, and no pictured page uses it.

Three other ways didn't hold a picture still, so there's no need to try them again (measured 2026-11-21): steps of 16ms with a frame forced after each, Chrome's own virtual time, and taking one scene at a time, which still changed 6 pictures and took 4 minutes.

The tool uses whichever Edge the PC has, so another PC, or an update of Edge, could change pictures whose screens didn't (inference). No run on a second PC is on record.

Pictures are saved at twice the screen's size, in up to 256 colors. That looked the same as full color on our screens, at half the bytes.

## Where to check

The list of pages and every hold are in `tools/screenshots.ts`. The docs' side is `src/docs-site/prepare.ts`, which cuts the crops, and `src/docs-site/lib/shots.ts`, which reads the layout files.

## History

- 2026-12-14: Every picture was dark only, in the docs' light theme too.
- 2026-11-28: The tool took no pictures of the profile extension.
- 2026-11-25: The EFB app's pictures were named for what people call each scene, so a new name broke the docs' links. The tool also fixed what `Math.random` gave, for the checks in first-time setup, which are gone.
