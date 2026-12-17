// The page to start from: what Dual Input is and its systems on the left, and what's going on beside
// them, from what's being worked on to what landed.

import { ArrowRight, CirclePlay, GitCommitHorizontal, ListTodo, type LucideIcon } from "lucide-react"
import { type ReactNode, useMemo } from "react"

import { items, projects } from "../../src/find.ts"
import { isMinor, type Memory, newest, type Note, text } from "../../src/notes.ts"
import type { Place } from "./app.tsx"
import { tops } from "./kinds.tsx"
import { ProjectCard } from "./projects.tsx"
import { NoteRow, Opened, useArrows } from "./rows.tsx"
import { PartList } from "./system.tsx"

/** How many changes the page shows before it sends you to all of them. */
const LATELY = 15

export function Overview({ memory, place, go, open, onMenu }: { memory: Memory; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void; onMenu: ReactNode }) {
  useArrows()
  const { going, work, waiting, minor, landed } = useMemo(() => {
    const now = (note: Note) => ["now", "next"].includes(text(note.header["status"]))
    const changes = [...memory.notes.values()].filter((note) => note.kind === "change")
    const going = projects(memory).filter(now)
    // A project's card speaks for its items.
    const all = items(memory, {}).filter((note) => !going.some((project) => project.name === note.header["project"]))
    const rest = all.filter((note) => !now(note))
    return { going, work: all.filter(now), waiting: rest.filter((note) => !isMinor(note)), minor: rest.filter(isMinor).length, landed: changes.sort(newest).slice(0, LATELY) }
  }, [memory])
  const busy = going.length + work.length > 0
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background lg:flex-row lg:overflow-hidden">
      <section aria-label="Dual Input" className="flex shrink-0 flex-col border-hairline lg:w-[clamp(22rem,28vw,40rem)] lg:overflow-y-auto lg:border-r">
        <div className="px-2 pt-1.5 lg:hidden">{onMenu}</div>
        <div className="px-5 pb-8 pt-2 lg:px-6 lg:pt-7">
          <h1 className="text-2xl font-semibold leading-[1.3] tracking-[-0.017em]">Dual Input</h1>
          <p className="mt-2 text-pretty text-[15px] leading-relaxed text-muted">
            A shared cockpit for Microsoft Flight Simulator 2024: pilots on their own PCs fly one aircraft together. This is what we know about it: how it works, why it's built this way, what we found out about the sim, and what's open.
          </p>
          <PartList title="Its systems" memory={memory} parts={tops(memory, false)} open={open} />
          <PartList title="What it works with" memory={memory} parts={tops(memory, true)} open={open} />
        </div>
      </section>

      <div
        className={`grid min-w-0 flex-1 content-start gap-2.5 p-2.5 lg:content-stretch lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-3 lg:p-3 min-[110rem]:grid-rows-1 ${busy ? "min-[110rem]:grid-cols-3" : "min-[110rem]:grid-cols-[15rem_minmax(0,1fr)_minmax(0,1fr)]"}`}
      >
        <Panel icon={CirclePlay} title="Being worked on" className="lg:max-h-[60vh] min-[110rem]:max-h-none">
          {going.length > 0 && (
            <ul className="grid gap-2 px-2 pb-2">
              {going.map((project) => (
                <ProjectCard key={project.file} memory={memory} project={project} onClick={() => open(project)} />
              ))}
            </ul>
          )}
          <ul className="px-1">
            {work.map((note) => (
              <NoteRow key={note.file} memory={memory} note={note} onPick={open} />
            ))}
          </ul>
          {!busy && <p className="px-4 pb-4 text-[13px] text-faint">Nothing right now</p>}
        </Panel>
        <Panel icon={ListTodo} title="Open" count={waiting.length} more="All items" onMore={() => go({ view: "items" })}>
          <ul className="px-1">
            {waiting.map((note) => (
              <NoteRow key={note.file} memory={memory} note={note} onPick={open} />
            ))}
          </ul>
          {minor > 0 && <p className="px-4 pb-4 pt-1.5 text-[13px] text-faint">And {minor} minor</p>}
        </Panel>
        <Panel icon={GitCommitHorizontal} title="Landed lately" more="All changes" onMore={() => go({ view: "changes" })} className="lg:col-start-2 lg:row-span-2 lg:row-start-1 min-[110rem]:col-start-3 min-[110rem]:row-span-1">
          <ul className="px-1 pb-2">
            {landed.map((note) => (
              <NoteRow key={note.file} memory={memory} note={note} dated onPick={open} />
            ))}
          </ul>
        </Panel>
      </div>
      <Opened memory={memory} place={place} rows={[...work, ...waiting, ...landed]} go={go} open={open} />
    </div>
  )
}

/** One area of the page, with its own edges and its own scroll. */
function Panel({ icon: Icon, title, count, more, onMore, className = "", children }: { icon: LucideIcon; title: string; count?: number; more?: string; onMore?: () => void; className?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={`flex min-h-0 flex-col rounded-xl bg-panel ${className}`}>
      <h2 className="flex h-11 shrink-0 items-center gap-2 px-4 text-[13px] font-medium">
        <Icon className="size-4 text-faint" strokeWidth={1.75} />
        {title}
        {count !== undefined && <span className="font-normal tabular-nums text-faint">{count}</span>}
        {more && (
          <button type="button" onClick={onMore} className="ml-auto flex items-center gap-1.5 font-normal text-muted hover:text-foreground">
            {more} <ArrowRight className="size-3.5" strokeWidth={1.75} />
          </button>
        )}
      </h2>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  )
}
