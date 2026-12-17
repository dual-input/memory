// The notes of one view, grouped by kind where the view holds more than one, with a tab for each kind.

import { type ReactNode, useEffect, useMemo, useRef } from "react"

import { isDropped, isOpen, isWork, type Memory, type Note, text } from "../../src/notes.ts"
import type { Place } from "./app.tsx"
import { day, KindIcon, MANY, ORDER, Title } from "./kinds.tsx"

interface Props {
  memory: Memory
  title: string
  notes: Note[]
  place: Place
  part?: Note
  selected?: string
  go: (to: Partial<Place>, replace?: boolean) => void
  onMenu: ReactNode
  /** A phone shows the list or the note, and this says the note. */
  hidden: boolean
}

export function List({ memory, title, notes, place, part, selected, go, onMenu, hidden }: Props) {
  const groups = useMemo(() => group(notes, place), [notes, place.view, place.kind])
  const kinds = ORDER.map((kind) => [kind, notes.filter((note) => note.kind === kind).length] as const).filter(([, count]) => count > 0)
  const rows = groups.flatMap(([, within]) => within)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => void scroller.current?.scrollTo(0, 0), [place.view, place.kind])

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest?.("input, textarea, dialog") || event.ctrlKey || event.metaKey || event.altKey) return
      const by = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[event.key]
      if (!by || rows.length === 0) return
      event.preventDefault()
      const at = rows.findIndex((note) => note.name === selected)
      const next = rows[at < 0 ? 0 : Math.min(rows.length - 1, Math.max(0, at + by))]
      if (next) go({ note: next.name }, at >= 0)
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [rows, selected, go])

  return (
    <section aria-label={title} className={`${hidden ? "hidden md:flex" : "flex"} min-w-0 flex-1 flex-col border-hairline bg-background md:w-[23rem] md:flex-none md:border-r xl:w-[27rem]`}>
      <header className="flex h-12 shrink-0 items-center gap-1 px-2 lg:px-4">
        {onMenu}
        <h1 className="flex-1 truncate text-[15px] font-semibold tracking-[-0.01em]">{title}</h1>
        {part && (
          <button type="button" onClick={() => go({ note: part.name })} className="rounded-lg px-2.5 py-1 text-[13px] text-muted hover:bg-hover hover:text-foreground md:hidden">
            About it
          </button>
        )}
        <span className="pr-1 text-xs tabular-nums text-faint">{rows.length}</span>
      </header>
      {kinds.length > 1 && (
        <div role="tablist" aria-label="Kinds" className="flex shrink-0 gap-0.5 overflow-x-auto px-2 pb-2 [scrollbar-width:none] lg:px-2.5">
          <Tab on={!place.kind} name="All" onClick={() => go({ kind: undefined })} />
          {kinds.map(([kind]) => (
            <Tab key={kind} on={place.kind === kind} name={MANY[kind] ?? kind} onClick={() => go({ kind })} />
          ))}
        </div>
      )}
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-2 pb-10">
        {groups.map(([name, within]) => (
          <section key={name}>
            {groups.length > 1 && <h2 className="sticky top-0 z-10 bg-background px-2.5 pb-1.5 pt-4 text-xs font-medium text-muted">{name} <span className="font-normal tabular-nums text-faint">{within.length}</span></h2>}
            <ul>
              {within.map((note) => (
                <Row key={note.file} memory={memory} note={note} part={part} on={note.name === selected} onClick={() => go(note.kind === "project" ? { view: `project/${note.name}` } : { note: note.name })} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}

function Tab({ on, name, onClick }: { on: boolean; name: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={`h-7 shrink-0 whitespace-nowrap rounded-lg px-2 text-[13px] ${on ? "bg-selected text-foreground" : "text-muted hover:bg-hover hover:text-foreground"}`}
    >
      {name}
    </button>
  )
}

function Row({ memory, note, part, on, onClick }: { memory: Memory; note: Note; part?: Note; on: boolean; onClick: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (on) button.current?.scrollIntoView({ block: "nearest" })
  }, [on])
  const where = note.about.filter((name) => name !== part?.name).map((name) => text(memory.parts.get(name)?.header["name"]) || name)
  const facts = [note.kind === "item" ? text(note.header["type"]) : "", isDropped(note) ? "dropped" : "", day(note.date), where.slice(0, 2).join(", ")].filter(Boolean)
  return (
    <li>
      <button
        ref={button}
        type="button"
        onClick={onClick}
        aria-current={on ? "true" : undefined}
        className={`flex w-full scroll-mt-10 gap-2.5 rounded-[10px] px-2.5 py-2 text-left ${on ? "bg-selected" : "hover:bg-hover"}`}
      >
        <KindIcon note={note} className="mt-0.5" />
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-3 text-[13.5px] leading-[1.45] ${isDropped(note) ? "text-muted line-through" : on ? "text-foreground" : "text-foreground/90"}`}>
            <Title>{note.title}</Title>
          </span>
          <span className="mt-0.5 block truncate text-xs text-faint">{facts.join(" · ")}</span>
        </span>
      </button>
    </li>
  )
}

function group(notes: Note[], { view, kind }: Place): [string, Note[]][] {
  const picked = kind ? notes.filter((note) => note.kind === kind) : notes
  const cut = (names: readonly string[], of: (note: Note) => string, called: (name: string) => string) =>
    names.map((name) => [called(name), picked.filter((note) => of(note) === name)] as [string, Note[]]).filter(([, within]) => within.length > 0)
  if (kind === "item" || kind === "project") {
    return cut(["now", "next", "new", "later", "done", "dropped"], (note) => text(note.header["status"]), (status) => `${status[0]?.toUpperCase()}${status.slice(1)}`)
  }
  if (view === "latest" || view === "changes" || kind) {
    const months = [...new Set(picked.map((note) => note.date.slice(0, 7)))]
    return cut(months, (note) => note.date.slice(0, 7), (month) => new Date(`${month}-01T00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" }))
  }
  // Closed work leaves a part's list, since it says what's known and what's open.
  return cut(ORDER, (note) => (isWork(note) && !isOpen(note) ? "" : note.kind), (name) => MANY[name] ?? name)
}
