// What changed, newest first and a week at a time, to show how the project is going. Each is only a
// name here, and opens for the rest.

import { useMemo } from "react"

import { type Memory, newest, type Note, text } from "../../src/notes.ts"
import type { Place } from "./app.tsx"
import { day, Title } from "./kinds.tsx"
import { Area, Count } from "./kit.tsx"
import { JustWritten } from "./live.tsx"
import { Opened, useArrows } from "./rows.tsx"

const DAY = 24 * 60 * 60 * 1000

/** A moment as the day it falls on here, as notes write one. */
const dayOf = (at: number) => new Date(at).toLocaleDateString("en-CA")

/** The Monday of a day's week. */
function monday(date: string): string {
  const at = new Date(`${date}T12:00`)
  return dayOf(at.getTime() - ((at.getDay() + 6) % 7) * DAY)
}

function weekOf(start: string): string {
  const now = monday(dayOf(Date.now()))
  if (start === now) return "This week"
  const at = new Date(`${start}T12:00`).getTime()
  if (dayOf(at + 7 * DAY) === now) return "Last week"
  return `${day(start)} to ${day(dayOf(at + 6 * DAY))}`
}

export function Changes({ memory, place, go, open }: { memory: Memory; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  useArrows()
  const changes = useMemo(() => [...memory.notes.values()].filter((note) => note.kind === "change").sort(newest), [memory])
  const weeks = [...new Set(changes.map((note) => monday(note.date)))]
  return (
    <section aria-label="Changes" className="min-w-0 flex-1 overflow-y-auto bg-background">
      {/* A list of names needs no more room than this, and keeps both its edges straight. */}
      <div className="mx-auto max-w-[54rem] px-3 pb-16 pt-1 lg:px-4 lg:pt-6">
        <header className="flex h-14 items-center gap-2.5 px-1">
          <h1 className="text-xl font-semibold tracking-[-0.015em]">Changes</h1>
          <Count value={changes.length} className="pt-1 text-[13px]" />
        </header>
        {weeks.map((week, i) => {
          const within = changes.filter((note) => monday(note.date) === week)
          return (
            <Area key={week} at={i} title={weekOf(week)} count={within.length} className="mb-3">
              <ul className="p-1.5">
                {within.map((note) => (
                  <Change key={note.file} memory={memory} note={note} onPick={() => open(note)} />
                ))}
              </ul>
            </Area>
          )
        })}
      </div>
      <Opened memory={memory} place={place} rows={changes} go={go} open={open} />
    </section>
  )
}

function Change({ memory, note, onPick }: { memory: Memory; note: Note; onPick: () => void }) {
  return (
    <li className="relative flex min-h-9 items-center gap-4 rounded-2xl px-3 py-1.5 text-[13.5px] leading-[1.45] hover:bg-hover">
      <JustWritten note={note} />
      <span className="w-12 shrink-0 text-xs tabular-nums text-faint">{day(note.date)}</span>
      <button type="button" data-item={note.name} onClick={onPick} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary">
        <Title>{note.title}</Title>
      </button>
      <span className="shrink-0 text-xs text-faint max-sm:hidden">{note.about.map((name) => text(memory.parts.get(name)?.header["name"]) || name).join(" · ")}</span>
    </li>
  )
}
