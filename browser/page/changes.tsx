// What changed, newest first and a week at a time, to show how the project is going. Each is only a
// name here, and opens for the rest.

import { type ReactNode, useMemo } from "react"

import { type Memory, newest, type Note, text } from "../../src/notes.ts"
import type { Place } from "./app.tsx"
import { day, Title } from "./kinds.tsx"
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

export function Changes({ memory, place, go, open, onMenu }: { memory: Memory; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void; onMenu: ReactNode }) {
  useArrows()
  const changes = useMemo(() => [...memory.notes.values()].filter((note) => note.kind === "change").sort(newest), [memory])
  const weeks = [...new Set(changes.map((note) => monday(note.date)))]
  return (
    <section aria-label="Changes" className="min-w-0 flex-1 overflow-y-auto bg-background">
      {/* A list of names needs no more room than this, and keeps both its edges straight. */}
      <div className="mx-auto max-w-[54rem] px-2 pb-16 lg:px-4 lg:pt-6">
        <header className="flex h-12 items-center gap-2 lg:px-3">
          {onMenu}
          <h1 className="text-[15px] font-semibold tracking-[-0.01em] lg:text-xl lg:tracking-[-0.015em]">Changes</h1>
          <span className="text-[13px] tabular-nums text-faint lg:pt-1">{changes.length}</span>
        </header>
        {weeks.map((week) => {
          const within = changes.filter((note) => monday(note.date) === week)
          return (
            <section key={week} className="pb-5">
              <h2 className="mb-1 flex h-9 items-center gap-2.5 rounded-lg bg-panel px-3 text-[13px] font-medium">
                {weekOf(week)}
                <span className="font-normal tabular-nums text-faint">{within.length}</span>
              </h2>
              <ul>
                {within.map((note) => (
                  <Change key={note.file} memory={memory} note={note} onPick={() => open(note)} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <Opened memory={memory} place={place} rows={changes} go={go} open={open} />
    </section>
  )
}

function Change({ memory, note, onPick }: { memory: Memory; note: Note; onPick: () => void }) {
  return (
    <li className="relative flex min-h-9 items-center gap-4 rounded-lg px-3 py-1.5 text-[13.5px] leading-[1.45] hover:bg-hover">
      <span className="w-12 shrink-0 text-xs tabular-nums text-faint">{day(note.date)}</span>
      <button type="button" data-item={note.name} onClick={onPick} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary">
        <Title>{note.title}</Title>
      </button>
      <span className="shrink-0 text-xs text-faint max-sm:hidden">{note.about.map((name) => text(memory.parts.get(name)?.header["name"]) || name).join(" · ")}</span>
    </li>
  )
}
