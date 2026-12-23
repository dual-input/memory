// What changed, day by day, newest first: a card a day on one thin line, with each release as a mark on
// it, above what went out in it. Where the window has room, the change that's picked is written out
// beside the list, so the arrow keys walk through the days.

import { Tag } from "lucide-react"
import { type MouseEvent, useEffect, useMemo, useRef, useState } from "react"

import { list, type Memory, newest, type Note, text } from "../../../src/notes.ts"
import { address, PageName, type Place } from "../app.tsx"
import { day, monthAndDay, plain, Title } from "../kit/kinds.tsx"
import { arriving, CARD } from "../kit/kit.tsx"
import { Opened, opens, useArrows } from "../kit/rows.tsx"
import { JustWritten, releases } from "../live.tsx"
import { Diffs } from "../note/diffs.tsx"
import { Away, AWAY, CODE, Reading } from "../note/note.tsx"
import { Steps } from "../note/sheet.tsx"

const ROOM = matchMedia("(min-width: 1280px)")

/** Whether a change can show beside the list. */
function useRoom(): boolean {
  const [room, setRoom] = useState(ROOM.matches)
  useEffect(() => {
    const change = () => setRoom(ROOM.matches)
    ROOM.addEventListener("change", change)
    return () => ROOM.removeEventListener("change", change)
  }, [])
  return room
}

type Stop = { version: string; date: string } | { upcoming: number } | { date: string; notes: Note[] }

/** Newest first, and within a day by the commits they landed with. */
export const landedLast = (a: Note, b: Note) => b.date.localeCompare(a.date) || (releases.since[a.file] ?? Infinity) - (releases.since[b.file] ?? Infinity) || newest(a, b)

/**
 * The line's stops: each day with a change, and each release above the first day that has something in it. What
 * hasn't gone out yet is under the release it will go out in, which has no number until it's made.
 */
function stops(changes: Note[]): Stop[] {
  const all: Stop[] = []
  const add = (notes: Note[]) => {
    for (const date of new Set(notes.map((note) => note.date))) all.push({ date, notes: notes.filter((note) => note.date === date) })
  }
  const waiting = changes.filter((note) => !releases.of[note.file])
  if (waiting.length > 0) all.push({ upcoming: waiting.length })
  add(waiting)
  for (const release of releases.all) {
    all.push(release)
    add(changes.filter((note) => releases.of[note.file] === release.version))
  }
  return all
}

const DAY = 24 * 60 * 60 * 1000
const local = (at: number) => new Date(at).toLocaleDateString("en-CA")

/** A day as someone would say it, and what's worth adding below. */
function said(date: string): [name: string, more: string] {
  if (date === local(Date.now())) return ["Today", monthAndDay(date)]
  if (date === local(Date.now() - DAY)) return ["Yesterday", monthAndDay(date)]
  return [monthAndDay(date), new Date(`${date}T00:00`).toLocaleDateString("en-US", { weekday: "short" })]
}

export function Changes({ memory, place, go, open }: { memory: Memory; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  useArrows()
  const room = useRoom()
  const all = useMemo(() => stops([...memory.notes.values()].filter((note) => note.kind === "change").sort(landedLast)), [memory])
  const changes = useMemo(() => all.flatMap((stop) => ("notes" in stop ? stop.notes : [])), [all])
  // The picked change stays beside the list while a note one of its links leads to is open over the page.
  const last = useRef<string>(undefined)
  const named = changes.find((note) => note.name === place.note)
  if (named) last.current = named.name
  // A link to a release opens at it, with the first change that went out in it beside the list.
  const opening = place.release ? changes.find((note) => releases.of[note.file] === place.release) : undefined
  const beside = room ? (named ?? opening ?? changes.find((note) => note.name === last.current) ?? changes[0]) : undefined
  // The picked one's row has the focus, so the arrow keys go on from it.
  const rowOf = (note: Note) => document.querySelector<HTMLElement>(`[data-item="${CSS.escape(note.name)}"]`)
  const pick = (note: Note) => {
    if (!room) return open(note)
    go({ note: note.name, release: undefined }, true)
    rowOf(note)?.focus({ preventScroll: true })
  }
  const step = (by: number) => {
    const to = beside && changes[changes.indexOf(beside) + by]
    if (to) rowOf(to)?.focus()
  }
  // What a change did to the code has a pane of its own beside it where the window is wide enough.
  const split = beside !== undefined && list(beside.header["commits"]).length > 0
  const wide = (classes: string) => (split ? classes : "")
  // A page opened on a change further down shows it in the list too, and one opened at a release starts the list at it.
  useEffect(() => {
    if (room && named) rowOf(named)?.closest("li")?.scrollIntoView({ block: "center" })
  }, [])
  useEffect(() => {
    if (place.release) document.querySelector(`[data-release="${CSS.escape(place.release)}"]`)?.scrollIntoView({ block: "start" })
  }, [place.release])
  const toRelease = (version: string) => go({ release: version, note: undefined })
  const toNotes = (version: string) => go({ view: `releases/${version}` })
  return (
    <section aria-label="Changes" className="flex min-w-0 flex-1 bg-background">
      <div className="flex min-w-0 flex-1 flex-col border-hairline xl:w-[clamp(34rem,38vw,48rem)] xl:flex-none xl:border-r">
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 lg:px-4">
          <PageName name="Changes" count={changes.length} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 lg:px-4">
          <ol className="relative grid grid-cols-1 gap-2.5 before:absolute before:bottom-8 before:left-[78px] before:top-6 before:w-px before:bg-line max-sm:before:left-[62px]">
            {all.map((stop, i) =>
              "version" in stop ? (
                <Release key={stop.version} {...stop} at={i} pick={toRelease} notes={toNotes} />
              ) : "upcoming" in stop ? (
                <Upcoming key="upcoming" count={stop.upcoming} at={i} notes={toNotes} />
              ) : (
                <li key={`${stop.date} ${stop.notes[0]?.file}`} style={arriving(i)} className="rise relative pl-[96px] max-sm:pl-[78px]">
                  <Day date={stop.date} picked={beside !== undefined && stop.notes.includes(beside)} />
                  <ul className={CARD}>
                    {stop.notes.map((note) => (
                      <Change key={note.file} memory={memory} note={note} picked={note === beside} onPick={() => pick(note)} onFocus={() => room && note !== beside && go({ note: note.name, release: undefined }, true)} />
                    ))}
                  </ul>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
      {beside && (
        <div key={beside.file} className="@container flex min-w-0 flex-1">
          {/* Where the window is wide, the code's pane is beside the text, and each scrolls by itself. Elsewhere the code is below the text, in one scroll, and wider than the text, since code reads better with fewer lines wrapped and text worse with more on each. */}
          <div className={`flex min-w-0 flex-1 flex-col overflow-y-auto px-6 pb-16 ${wide("@[88rem]:flex-row @[88rem]:overflow-hidden @[88rem]:p-0")}`}>
            {/* Where there's room beside it, there's room above it too, down to the first day's card, unless the code's pane has that room. */}
            <div className={`mx-auto w-full max-w-[43rem] shrink-0 pt-[clamp(0px,calc((100cqw-46rem)/2),6.5rem)] ${wide("@[88rem]:m-0 @[88rem]:w-[46rem] @[88rem]:max-w-none @[88rem]:overflow-y-auto @[88rem]:px-6 @[88rem]:pb-16 @[88rem]:pt-0")}`}>
              {/* It stays at the top while the text scrolls under it. */}
              <header className="sticky top-0 z-20 flex h-14 items-center gap-1 bg-background">
                <Landed note={beside} pick={toRelease} />
                <span className="-mr-[7px] ml-auto flex items-center gap-1 [&>span]:order-first [&>span]:mr-1.5">
                  <Steps at={changes.indexOf(beside)} of={changes.length} by={step} />
                </span>
              </header>
              <div className="turn-in pt-2">
                <Reading memory={memory} note={beside} open={open} facts={[]} />
              </div>
            </div>
            {split && (
              <div aria-label="What it changed in the code" className="mx-auto mt-10 w-full max-w-[60rem] @[88rem]:m-0 @[88rem]:flex @[88rem]:min-h-0 @[88rem]:max-w-none @[88rem]:flex-1 @[88rem]:flex-col @[88rem]:border-l @[88rem]:border-hairline @[88rem]:px-4 @[88rem]:pb-4">
                <Diffs note={beside} className="turn-in" />
              </div>
            )}
          </div>
        </div>
      )}
      {!(room && named) && <Opened memory={memory} place={place} rows={changes} go={go} open={open} />}
    </section>
  )
}

/** A release's own address on this page, which a link to it can give. */
const releaseAddress = (version: string) => address({ view: "changes", release: version })

/** Goes to a release in the list, from a link that a middle click or a copy still finds the address of. */
const toward = (version: string, pick: (version: string) => void) => (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  pick(version)
}

/** When a change landed, and the release it went out in. */
function Landed({ note, pick }: { note: Note; pick: (version: string) => void }) {
  const [name, more] = said(note.date)
  const version = releases.of[note.file]
  return (
    <p className="flex items-center gap-2.5 text-[13px] text-muted">
      <time dateTime={note.date}>{/day$/.test(name) ? `${name}, ${more}` : `${more}, ${name}`}</time>
      <span aria-hidden className="h-3.5 w-px bg-line" />
      {version ? (
        <a href={releaseAddress(version)} onClick={toward(version, pick)} title="Show this release in the list" className="flex items-center gap-1.5 hover:text-primary">
          <Tag className="size-3.5" strokeWidth={1.75} />
          {version}
        </a>
      ) : (
        "In the upcoming release"
      )}
    </p>
  )
}

/** A day on the line, which keeps beside what it holds as that scrolls. The Activity page has the same line. */
export function Day({ date, picked }: { date: string; picked: boolean }) {
  const [name, more] = said(date)
  return (
    <time dateTime={date} className="absolute left-0 top-0 h-full w-[64px] text-xs tabular-nums leading-[1.45] max-sm:w-[50px] max-sm:text-[11px]">
      {/* A day of several changes keeps its date beside them as they scroll, and its dot slides down the line with it. */}
      <span className="sticky top-0 flex flex-col pl-1 pt-3">
        <span className={`whitespace-nowrap ${picked ? "text-primary" : "text-muted"}`}>{name}</span>
        <span className="text-[11px] text-faint">{more}</span>
        <span className={`absolute -right-[18px] top-[17px] size-[7px] rounded-full ring-4 ring-background max-sm:-right-4 ${picked ? "bg-primary" : "bg-faint"}`} />
      </span>
    </time>
  )
}

/**
 * A release, across the line, above the days whose changes went out in it. Its number links here, so a link to
 * what went out in a release can be shared, and its notes on GitHub are a click beside it.
 */
function Release({ version, date, at, pick, notes }: { version: string; date: string; at: number; pick: (version: string) => void; notes: (version: string) => void }) {
  const latest = version === releases.all[0]?.version
  return (
    <li data-release={version} style={arriving(at)} className="rise relative flex h-11 scroll-mt-1 items-center gap-3 whitespace-nowrap pl-[96px] text-[13px] max-sm:gap-2 max-sm:pl-[78px]">
      <span className="absolute left-[78.5px] grid size-7 -translate-x-1/2 place-items-center rounded-full bg-background max-sm:left-[62.5px]">
        <Tag className={`size-4 ${latest ? "text-primary" : "text-muted"}`} strokeWidth={1.75} />
      </span>
      <span className="flex items-center gap-1.5">
        <a href={releaseAddress(version)} onClick={toward(version, pick)} title="Link to this release" className={`font-semibold underline-offset-4 hover:underline ${latest ? "text-primary" : ""}`}>
          {version}
        </a>
        <a {...AWAY} href={`${CODE}/releases/tag/${version}`} title="Its notes on GitHub" className="grid place-items-center hover:[&_svg]:text-foreground">
          <Away />
        </a>
      </span>
      {latest && <span className="flex h-5 items-center rounded-3xl bg-primary/15 px-2 text-[11px] font-medium text-primary">Latest release</span>}
      <span className="text-xs text-faint max-sm:hidden">Released {day(date)}</span>
      <span className="h-px flex-1 bg-hairline" />
      <a href={address({ view: `releases/${version}` })} onClick={toward(version, notes)} className="text-xs text-muted hover:text-foreground">
        Release notes
      </a>
    </li>
  )
}

/** Above what hasn't gone out yet, as a release is above what went out in it, with its line still to be drawn. */
function Upcoming({ count, at, notes }: { count: number; at: number; notes: (version: string) => void }) {
  return (
    <li style={arriving(at)} className="rise relative flex h-11 items-center gap-3 whitespace-nowrap pl-[96px] text-[13px] max-sm:gap-2 max-sm:pl-[78px]">
      <span className="absolute left-[78.5px] grid size-7 -translate-x-1/2 place-items-center rounded-full bg-background max-sm:left-[62.5px]">
        <Tag className="size-4 text-faint" strokeWidth={1.75} />
      </span>
      <span className="font-semibold text-muted">Upcoming release</span>
      <span className="text-xs text-faint max-sm:hidden">{count === 1 ? "1 change so far" : `${count} changes so far`}</span>
      <span className="flex-1 border-t border-dashed border-line" />
      <a href={address({ view: "releases/upcoming" })} onClick={toward("upcoming", notes)} className="text-xs text-muted hover:text-foreground">
        What's coming
      </a>
    </li>
  )
}

function Change({ memory, note, picked, onPick, onFocus }: { memory: Memory; note: Note; picked: boolean; onPick: () => void; onFocus: () => void }) {
  return (
    <li onClick={opens(onPick)} className={`group/change relative cursor-pointer px-4 pb-3 pt-2.5 first:rounded-t-[9.4px] last:rounded-b-[9.4px] [&+&]:border-t [&+&]:border-hairline ${picked ? "" : "hover:bg-hover"}`}>
      {/* The sidebar's mark, inside the card's edges, with its corners in step with the card's. It doesn't slide as the sidebar's does, since it's as big as a card. */}
      {picked && <span aria-hidden className="absolute inset-1 rounded-[6.4px] bg-primary/10" />}
      <JustWritten note={note} className="" />
      <span className="relative flex items-baseline gap-3">
        <button type="button" data-item={note.name} aria-current={picked ? "true" : undefined} onFocus={onFocus} className={`min-w-0 flex-1 text-pretty text-left text-[14px] font-medium leading-[1.45] focus-visible:outline-none ${picked ? "text-primary" : "focus-visible:underline"}`}>
          <Title>{note.title}</Title>
        </button>
        <span className={`max-w-[45%] shrink-0 truncate text-xs max-sm:hidden ${picked ? "text-[color-mix(in_oklab,var(--faint)_65%,var(--primary))]" : "text-faint"}`}>{note.about.map((name) => text(memory.parts.get(name)?.header["name"]) || name).join(" · ")}</span>
      </span>
      <span className={`relative mt-0.5 line-clamp-2 text-pretty text-[13px] leading-[1.5] ${picked ? "text-[color-mix(in_oklab,var(--muted)_65%,var(--primary))]" : "text-muted"}`}>{plain(note.body.split(/\n\s*\n/)[0] ?? "")}</span>
    </li>
  )
}
