// Selecting items to start on together. A box takes an item's first icon's place while its row is pointed
// at, and on every row once one is selected, so the rest are a click each. A selected item stays selected
// while it's read in its sheet, which can select it too, and a bar at the bottom copies one prompt for all
// of them.

import { Check, X } from "lucide-react"
import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react"

import type { Note } from "../../../src/notes.ts"
import { CopyButton } from "../note/copy.tsx"
import { CARD } from "./kit.tsx"

export interface Selecting {
  has: (note: Note) => boolean
  /** Selects it or lets it go, and with `run`, every row from the one pressed last to it, as that one went. */
  toggle: (note: Note, run?: boolean) => void
  clear: () => void
  /** What's selected, in the page's order, then any a filter now hides. */
  notes: Note[]
}

const Selected = createContext<Selecting | undefined>(undefined)
export const useSelecting = () => useContext(Selected)

/** What's selected among `rows`, the page's items in its order, for as long as the page is open. */
export function useSelection(rows: Note[]): Selecting {
  const [selected, setSelected] = useState<Map<string, Note>>(new Map())
  const last = useRef<{ name: string; on: boolean }>(undefined)
  return useMemo(() => {
    // Each from what's selected by then, so two presses before the page draws again both count.
    const toggle = (note: Note, run = false) =>
      setSelected((now) => {
        const next = new Map(now)
        const from = run && last.current ? rows.findIndex(({ name }) => name === last.current?.name) : -1
        const to = rows.findIndex(({ name }) => name === note.name)
        const on = from >= 0 && last.current ? last.current.on : !now.has(note.name)
        const span = from >= 0 && to >= 0 ? rows.slice(Math.min(from, to), Math.max(from, to) + 1) : [note]
        for (const each of span) on ? next.set(each.name, each) : next.delete(each.name)
        last.current = { name: note.name, on }
        return next
      })
    const order = new Map(rows.map(({ name }, i) => [name, i]))
    const notes = [...selected.values()].sort((a, b) => (order.get(a.name) ?? Infinity) - (order.get(b.name) ?? Infinity))
    return { has: (note) => selected.has(note.name), toggle, clear: () => setSelected(new Map()), notes }
  }, [selected, rows])
}

/**
 * Selects the focused row's item with Space or x, as a checkbox takes Space, and lets go of them all with Esc. A
 * sheet that's open has its own keys. Enter still opens the row's item.
 */
export function SelectingKeys({ selecting, rows, children }: { selecting: Selecting; rows: Note[]; children: ReactNode }) {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (event.key === "Escape" && selecting.notes.length > 0) selecting.clear()
      if (event.key !== " " && event.key !== "x") return
      const name = (document.activeElement as HTMLElement | null)?.dataset["item"]
      const note = rows.find((row) => row.name === name)
      if (!note) return
      event.preventDefault()
      selecting.toggle(note, event.shiftKey)
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [selecting, rows])
  return <Selected value={selecting}>{children}</Selected>
}

/** The box itself, filled once it's selected. */
export function Box({ on }: { on: boolean }) {
  return (
    <span className={`grid size-[15px] place-items-center rounded-[4.5px] border ${on ? "border-primary bg-primary text-background" : "border-faint bg-surface"}`}>
      {on && <Check className="size-3" strokeWidth={3} />}
    </span>
  )
}

/** An item's first icon, which turns into its box while its row is pointed at, and stays one once anything is selected. */
export function SelectBox({ note, children }: { note: Note; children: ReactNode }) {
  const selecting = useSelecting()
  if (!selecting) return children
  const on = selecting.has(note)
  const boxes = selecting.notes.length > 0
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={on ? "Selected" : "Select"}
      title="Select it, to start on several at once (Space, or shift-click for a run)"
      // A click leaves the focus where it was, since the box would otherwise keep it, and draw a square ring around
      // itself at the next key, Shift for a run included. A shift-click would also select the page's text. From the
      // keyboard, Space on the row's title selects it, so the box is no stop of its own.
      tabIndex={-1}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => selecting.toggle(note, event.shiftKey)}
      // Above the title's button, which covers its whole row so a press anywhere on it opens the item. What it takes
      // a press on is as big as a row's copy button, so a quick click a little off the box still selects.
      className="relative z-10 grid shrink-0 select-none place-items-center before:absolute before:left-1/2 before:top-1/2 before:size-7 before:-translate-1/2 before:rounded-2xl hover:before:bg-hover"
    >
      <span className={`relative grid place-items-center ${boxes ? "invisible" : "[@media(hover:hover)]:group-hover:invisible"}`}>{children}</span>
      <span className={`absolute inset-0 grid place-items-center ${boxes ? "" : "invisible [@media(hover:hover)]:group-hover:visible"}`}>
        <Box on={on} />
      </span>
    </button>
  )
}

/** In an item's sheet: whether it's selected, so an item can be read before it's chosen. */
export function SelectButton({ note }: { note: Note }) {
  const selecting = useSelecting()
  if (!selecting || note.kind !== "item") return null
  const on = selecting.has(note)
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={() => selecting.toggle(note)} title="Select it, to start on several at once (Space)" className="flex h-8 items-center gap-2 rounded-4xl px-3 text-[13px] font-medium text-muted hover:bg-hover hover:text-foreground">
      <Box on={on} />
      <span className="max-sm:sr-only">{on ? "Selected" : "Select"}</span>
    </button>
  )
}

/** At the bottom of the page while anything is selected: how many, and one prompt for them all. */
export function SelectedBar({ shown }: { shown: Note[] }) {
  const selecting = useSelecting()
  if (!selecting || selecting.notes.length === 0) return null
  const hidden = selecting.notes.filter((note) => !shown.some(({ name }) => name === note.name)).length
  return (
    <div className={`roll-in fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 py-1.5 pl-4 pr-1.5 shadow-xl ${CARD}`}>
      <span className="pr-1.5 text-[13px] font-medium tabular-nums">
        {selecting.notes.length === 1 ? "1 item" : `${selecting.notes.length} items`}
        {hidden > 0 && <span className="font-normal text-faint"> · {hidden} hidden by the filter</span>}
      </span>
      <CopyButton notes={selecting.notes} title="Copies a prompt to paste to your AI agent, to start on all of them" />
      <button type="button" onClick={selecting.clear} aria-label="Clear the selection (Esc)" title="Clear the selection (Esc)" className="grid size-8 place-items-center rounded-2xl text-muted hover:bg-hover hover:text-foreground">
        <X className="size-4" strokeWidth={1.75} />
      </button>
    </div>
  )
}
