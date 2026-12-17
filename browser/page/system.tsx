// The page of a part: what it is on the left, and everything known about it beside that, by kind.

import { ArrowLeft } from "lucide-react"
import { type ReactNode, useMemo } from "react"

import { byStatus, resting } from "../../src/find.ts"
import { isOpen, isWork, list, type Memory, newest, type Note, parentOf, text } from "../../src/notes.ts"
import type { Place } from "./app.tsx"
import { ICON, isOutside, MANY, ORDER, Title } from "./kinds.tsx"
import { CodeFiles, History, Prose, Related, Section } from "./note.tsx"
import { NoteRow, Opened, useArrows } from "./rows.tsx"

interface Props {
  memory: Memory
  part: Note
  place: Place
  go: (to: Partial<Place>, replace?: boolean) => void
  open: (to: Note) => void
  onMenu: ReactNode
}

export function SystemPage({ memory, part, place, go, open, onMenu }: Props) {
  useArrows()
  const groups = useMemo(() => {
    // Finished work leaves the page, since it says what's known and what's open.
    const notes = memory
      .under(part.name)
      .filter((note) => !isWork(note) || isOpen(note))
      .sort(newest)
    return ORDER.map((kind) => {
      const within = notes.filter((note) => note.kind === kind)
      return { kind, notes: kind === "item" || kind === "project" ? within.sort(byStatus) : within }
    }).filter(({ notes }) => notes.length > 0)
  }, [memory, part])
  const shown = place.kind ? groups.filter(({ kind }) => kind === place.kind) : groups
  const rows = shown.flatMap(({ notes }) => notes)
  const parent = memory.parts.get(parentOf(part.name) ?? "")
  // The overview's text links to most of the parts inside it, so only the others are listed.
  const inside = memory.below(part.name).filter((below) => !part.links.includes(below.file))
  const also = list(part.header["also"])
  const { links } = resting(memory, part)
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background lg:flex-row lg:overflow-hidden">
      <section aria-label={text(part.header["name"])} className="flex shrink-0 flex-col border-hairline lg:w-[clamp(25rem,35vw,44rem)] lg:border-r">
        <header className="flex h-12 shrink-0 items-center gap-1 px-2 lg:mt-1 lg:px-4">
          {onMenu}
          {parent ? (
            <button type="button" onClick={() => open(parent)} className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] text-muted hover:bg-hover hover:text-foreground">
              <ArrowLeft className="size-4" strokeWidth={1.75} /> {text(parent.header["name"])}
            </button>
          ) : (
            <span className="px-2 text-[13px] text-faint">{isOutside(part.name) ? "Outside Dual Input" : "System"}</span>
          )}
        </header>
        <div className="min-h-0 flex-1 px-5 pb-8 pt-2 lg:overflow-y-auto lg:px-6 lg:pb-16">
          <h1 className="text-balance text-2xl font-semibold leading-[1.3] tracking-[-0.017em]">{text(part.header["name"])}</h1>
          {!part.body && (
            <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-muted">
              <Title>{part.title}</Title>
            </p>
          )}
          {also.length > 0 && <p className="mt-2 text-pretty text-[13px] leading-relaxed text-faint">Also called {also.join(", ")}</p>}
          {part.body && <Prose memory={memory} note={part} source={part.body} open={open} className="mt-6" />}
          <PartList title="Inside it" memory={memory} parts={inside} open={open} />
          <CodeFiles note={part} />
          {part.history.length > 0 && <History memory={memory} note={part} open={open} />}
          <Related title="Mentioned in" notes={links.filter((note) => note.isPart)} open={open} />
        </div>
      </section>

      <section aria-label="What we know about it" className="flex min-w-0 flex-1 flex-col max-lg:shrink-0">
        <header className="flex h-12 shrink-0 items-center gap-1 overflow-x-auto px-3 [scrollbar-width:none] lg:mt-1">
          {groups.length > 1 && <Tab name="All" count={groups.reduce((sum, { notes }) => sum + notes.length, 0)} on={!place.kind} onClick={() => go({ kind: undefined }, true)} />}
          {groups.map(({ kind, notes }) => (
            <Tab key={kind} name={MANY[kind] ?? kind} count={notes.length} on={place.kind === kind || groups.length === 1} onClick={() => go({ kind }, true)} />
          ))}
        </header>
        <div className="min-h-0 flex-1 px-2 pb-10 lg:overflow-y-auto lg:px-3">
          {rows.length === 0 && <p className="px-3 text-[13px] text-faint">Nothing written yet.</p>}
          <div className="gap-x-6" style={{ columns: `36rem ${Math.max(1, shown.length)}` }}>
            {shown.map(({ kind, notes }) => {
              const Icon = ICON[kind]
              return (
                <section key={kind} className={`pb-5 ${notes.length < 25 ? "break-inside-avoid" : ""}`}>
                  <h2 className="mb-1 flex h-9 items-center gap-2.5 rounded-lg bg-panel px-3 text-[13px] font-medium">
                    {Icon && <Icon className="size-4 text-faint" strokeWidth={1.75} />}
                    {MANY[kind] ?? kind}
                    <span className="font-normal tabular-nums text-faint">{notes.length}</span>
                  </h2>
                  <ul>
                    {notes.map((note) => (
                      <NoteRow key={note.file} memory={memory} note={note} inside={part.name} dated={kind === "change"} onPick={open} />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </div>
      </section>
      <Opened memory={memory} place={place} rows={rows} go={go} open={open} />
    </div>
  )
}

/** Parts by name, each with what it is and how many notes it has. */
export function PartList({ title, memory, parts, open }: { title: string; memory: Memory; parts: Note[]; open: (to: Note) => void }) {
  if (parts.length === 0) return null
  return (
    <Section title={title}>
      <ul className="-mx-2.5">
        {parts.map((part) => (
          <li key={part.name}>
            <button type="button" onClick={() => open(part)} className="flex w-full items-baseline gap-3 rounded-lg px-2.5 py-1.5 text-left text-[13.5px] leading-[1.5] hover:bg-hover">
              <span className="w-28 shrink-0 font-medium">{text(part.header["name"])}</span>
              <span className="min-w-0 flex-1 text-pretty text-muted">
                <Title>{part.title}</Title>
              </span>
              <span className="text-xs tabular-nums text-faint">{memory.under(part.name).length}</span>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Tab({ name, count, on, onClick }: { name: string; count: number; on: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[13px] ${on ? "bg-selected" : "text-muted hover:bg-hover hover:text-foreground"}`}>
      {name}
      <span className="text-xs tabular-nums text-faint">{count}</span>
    </button>
  )
}
