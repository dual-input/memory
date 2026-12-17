// What every page that lists notes shares: a row to open one, the arrow keys along the rows, and the
// sheet a note opens in.

import { type MouseEvent, useEffect, useRef } from "react"

import { answer, isDropped, isMinor, isWork, type Memory, type Note, text } from "../../../src/notes.ts"
import type { Place } from "../app.tsx"
import { day, KindIcon, Title } from "./kinds.tsx"
import { JustWritten } from "../live.tsx"
import { Sheet } from "../note/sheet.tsx"

/** The arrows move along the rows as Tab does, and Enter opens the one they're on. */
export function useArrows(): void {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[event.key]
      if (!step || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return
      const buttons = [...document.querySelectorAll<HTMLElement>("[data-item]")]
      const on = buttons.indexOf(document.activeElement as HTMLElement)
      const at = on < 0 ? buttons.findIndex((button) => button.ariaCurrent === "true") : on
      event.preventDefault()
      buttons[Math.min(buttons.length - 1, Math.max(0, at + step))]?.focus()
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [])
}

/** The note the address names, over the page, with the page's own rows to step through. */
export function Opened({ memory, place, rows, go, open }: { memory: Memory; place: Place; rows: Note[]; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  const note = place.note ? (memory.notes.get(place.note) ?? memory.parts.get(place.note)) : undefined
  const last = useRef<string>(undefined)
  useEffect(() => {
    if (place.note) last.current = place.note
    else if (last.current) document.querySelector<HTMLElement>(`[data-item="${last.current}"]`)?.focus()
  }, [place.note])
  if (!note) return null
  return <Sheet memory={memory} note={note} among={rows} open={open} step={(to) => go({ note: to.name }, true)} close={() => go({ note: undefined })} />
}

/**
 * Opens a row's note wherever the row is pressed, except on another button in it. The row takes the
 * press, not the title's button, since whatever is drawn over a button or fades it takes presses from it.
 */
export const opens = (pick: () => void) => (event: MouseEvent<HTMLLIElement>) => {
  const on = (event.target as Element).closest("a, button")
  if (!on || on.matches("[data-item]")) pick()
}

/**
 * One note, told by its title, and by its answer where the title is a question. An item's is only a name,
 * so it says where it is too, short of `inside`, the part whose page this is.
 */
export function NoteRow({ memory, note, inside, dated, onPick }: { memory: Memory; note: Note; inside?: string; dated?: boolean; onPick: (note: Note) => void }) {
  const says = answer(note)
  const where = !isWork(note) ? [] : note.about.filter((name) => name !== inside).map((name) => text(memory.parts.get(name)?.header["name"]) || name)
  return (
    <li onClick={opens(() => onPick(note))} className="relative flex cursor-pointer items-start gap-2.5 rounded-2xl px-3 py-1.5 hover:bg-hover">
      <JustWritten note={note} />
      {isWork(note) && <KindIcon note={note} className="mt-0.5" />}
      <span className="min-w-0 flex-1 text-pretty text-[13.5px] leading-[1.45]">
        <button
          type="button"
          data-item={note.name}
          className={`mr-2 text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary ${isDropped(note) ? "text-muted line-through" : isMinor(note) ? "text-muted" : ""}`}
        >
          <Title>{note.title}</Title>
        </button>
        {where.length > 0 && <span className="whitespace-nowrap text-xs text-faint">{where.slice(0, 2).join(" · ")}</span>}
        {says && (
          <span className="block text-[13px] text-muted">
            <Title>{says}</Title>
          </span>
        )}
      </span>
      {dated && <span className="shrink-0 pt-px text-xs leading-[1.6] tabular-nums text-faint">{day(note.date)}</span>}
    </li>
  )
}
