// What changed, day by day, newest first: a card a day on one thin line, with each release as a mark on
// it, above what went out in it. Where the window has room, the change that's picked is written out
// beside the list, so the arrow keys walk through the days.

import { Tag } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { type Memory, newest, type Note, text } from "../../../src/notes.ts"
import { PageName, type Place } from "../app.tsx"
import { day, monthAndDay, plain, Title } from "../kit/kinds.tsx"
import { arriving, CARD, Glide } from "../kit/kit.tsx"
import { Opened, opens, useArrows } from "../kit/rows.tsx"
import { JustWritten, releases } from "../live.tsx"
import { Away, AWAY, CODE, factsOf, Reading } from "../note/note.tsx"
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

type Stop = { version: string; date: string } | { date: string; notes: Note[] }

/** The line's stops: each day with a change, and each release above the first day that has something in it. */
function stops(changes: Note[]): Stop[] {
  const all: Stop[] = []
  const add = (notes: Note[]) => {
    for (const date of new Set(notes.map((note) => note.date))) all.push({ date, notes: notes.filter((note) => note.date === date) })
  }
  add(changes.filter((note) => !releases.of[note.file]))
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
  const all = useMemo(() => stops([...memory.notes.values()].filter((note) => note.kind === "change").sort(newest)), [memory])
  const changes = useMemo(() => all.flatMap((stop) => ("notes" in stop ? stop.notes : [])), [all])
  // The picked change stays beside the list while a note one of its links leads to is open over the page.
  const last = useRef<string>(undefined)
  const named = changes.find((note) => note.name === place.note)
  if (named) last.current = named.name
  const beside = room ? (named ?? changes.find((note) => note.name === last.current) ?? changes[0]) : undefined
  // The picked one's row has the focus, so the arrow keys go on from it.
  const focus = (note: Note, options?: FocusOptions) => document.querySelector<HTMLElement>(`[data-item="${CSS.escape(note.name)}"]`)?.focus(options)
  const pick = (note: Note) => {
    if (!room) return open(note)
    go({ note: note.name }, true)
    focus(note, { preventScroll: true })
  }
  const step = (by: number) => {
    const to = beside && changes[changes.indexOf(beside) + by]
    if (to) focus(to)
  }
  return (
    <section aria-label="Changes" className="flex min-w-0 flex-1 bg-background">
      <div className="flex min-w-0 flex-1 flex-col border-hairline xl:w-[clamp(34rem,38vw,48rem)] xl:flex-none xl:border-r">
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 lg:px-4">
          <PageName name="Changes" count={changes.length} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 lg:px-4">
          <ol className="relative grid gap-2.5 before:absolute before:bottom-8 before:left-[78px] before:top-6 before:w-px before:bg-line max-sm:before:left-[62px]">
            {all.map((stop, i) =>
              "version" in stop ? (
                <Release key={stop.version} {...stop} at={i} />
              ) : (
                <li key={`${stop.date} ${stop.notes[0]?.file}`} style={arriving(i)} className="rise relative pl-[96px] max-sm:pl-[78px]">
                  <Day date={stop.date} />
                  <ul className={CARD}>
                    {stop.notes.map((note) => (
                      <Change key={note.file} memory={memory} note={note} picked={note === beside} onPick={() => pick(note)} onFocus={() => room && note !== beside && go({ note: note.name }, true)} />
                    ))}
                  </ul>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
      {beside && (
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-1 pl-[33px] pr-4">
            <Steps at={changes.indexOf(beside)} of={changes.length} by={step} />
          </header>
          <div key={beside.file} className="min-h-0 flex-1 overflow-y-auto px-10 pb-16 pt-3">
            <div className="turn-in max-w-[43rem]">
              <Reading memory={memory} note={beside} open={open} facts={factsOf(memory, beside, open).filter(([name]) => name !== "Kind")} />
            </div>
          </div>
        </div>
      )}
      {!(room && named) && <Opened memory={memory} place={place} rows={changes} go={go} open={open} />}
    </section>
  )
}

function Day({ date }: { date: string }) {
  const [name, more] = said(date)
  return (
    <time dateTime={date} className="absolute left-0 top-0 flex h-full w-[64px] flex-col pl-1 pt-3 text-xs tabular-nums leading-[1.45] max-sm:w-[50px]">
      <span className="whitespace-nowrap text-muted">{name}</span>
      <span className="text-[11px] text-faint">{more}</span>
      <span className="absolute -right-[18px] top-[17px] size-[7px] rounded-full bg-faint ring-4 ring-background max-sm:-right-4" />
    </time>
  )
}

/** A release, across the line, above the days whose changes went out in it. */
function Release({ version, date, at }: { version: string; date: string; at: number }) {
  const latest = version === releases.all[0]?.version
  return (
    <li style={arriving(at)} className="rise relative flex h-11 items-center gap-3 pl-[96px] text-[13px] max-sm:pl-[78px]">
      <span className="absolute left-[78.5px] grid size-7 -translate-x-1/2 place-items-center rounded-full bg-background max-sm:left-[62.5px]">
        <Tag className={`size-4 ${latest ? "text-primary" : "text-muted"}`} strokeWidth={1.75} />
      </span>
      <a {...AWAY} href={`${CODE}/releases/tag/${version}`} className={`flex items-center gap-1.5 font-semibold hover:text-primary ${latest ? "text-primary" : ""}`}>
        {version}
        <Away />
      </a>
      {latest && <span className="flex h-5 items-center rounded-3xl bg-primary/15 px-2 text-[11px] font-medium text-primary">Latest</span>}
      <span className="text-xs text-faint">Released {day(date)}</span>
      <span className="h-px flex-1 bg-hairline" />
    </li>
  )
}

function Change({ memory, note, picked, onPick, onFocus }: { memory: Memory; note: Note; picked: boolean; onPick: () => void; onFocus: () => void }) {
  return (
    <li onClick={opens(onPick)} className={`relative cursor-pointer px-4 pb-3 pt-2.5 first:rounded-t-[9.4px] last:rounded-b-[9.4px] [&+&]:border-t [&+&]:border-hairline ${picked ? "z-10" : "hover:bg-hover"}`}>
      {/* The sidebar's mark, over the card's own edge. */}
      {picked && (
        <span aria-hidden className="absolute -inset-px">
          <Glide name="change" className="rounded-4xl bg-picked" />
        </span>
      )}
      <JustWritten note={note} className="" />
      <span className="relative flex items-baseline gap-3">
        <button type="button" data-item={note.name} aria-current={picked ? "true" : undefined} onFocus={onFocus} className={`min-w-0 flex-1 text-pretty text-left text-[14px] font-medium leading-[1.45] focus-visible:outline-none ${picked ? "text-primary" : "focus-visible:underline"}`}>
          <Title>{note.title}</Title>
        </button>
        <span className="max-w-[45%] shrink-0 truncate text-xs text-faint max-sm:hidden">{note.about.map((name) => text(memory.parts.get(name)?.header["name"]) || name).join(" · ")}</span>
      </span>
      <span className="relative mt-0.5 line-clamp-2 text-pretty text-[13px] leading-[1.5] text-muted">{plain(note.body.split(/\n\s*\n/)[0] ?? "")}</span>
    </li>
  )
}
