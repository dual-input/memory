// The page to start from: what Dual Input is and its systems on the left, and what's going on beside
// them, from what's being worked on to what landed.

import { ArrowRight, Check, CirclePlay, Copy, GitCommitHorizontal, ListTodo, Sparkles, X } from "lucide-react"
import { useMemo } from "react"

import { GROUPS, items, projects, tops } from "../../../src/find.ts"
import { isMinor, type Memory, newest, type Note, text } from "../../../src/notes.ts"
import type { Place } from "../app.tsx"
import { Area } from "../kit/kit.tsx"
import { useCopy } from "../note/copy.tsx"
import { ProjectCard } from "./projects.tsx"
import { NoteRow, Opened, useArrows } from "../kit/rows.tsx"
import { PartList } from "./system.tsx"

/** How far back Landed lately goes, by whole days, so a busy day is never cut in half. */
const LATELY_DAYS = 30

export function Overview({ memory, place, go, open }: { memory: Memory; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  useArrows()
  const { going, later, work, waiting, minor, landed } = useMemo(() => {
    const now = (note: Note) => ["now", "next"].includes(text(note.header["status"]))
    const since = new Date(Date.now() - LATELY_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString("en-CA")
    const changes = [...memory.notes.values()].filter((note) => note.kind === "change")
    const going = projects(memory).filter(now)
    // What comes after them, so the page says where the work goes next.
    const later = projects(memory).filter((project) => text(project.header["status"]) === "later")
    // A project's card speaks for its items.
    const all = items(memory, {}).filter((note) => !going.some((project) => project.name === note.header["project"]))
    const rest = all.filter((note) => !now(note))
    return { going, later, work: all.filter(now), waiting: rest.filter((note) => !isMinor(note)), minor: rest.filter(isMinor).length, landed: changes.filter((note) => note.date >= since).sort(newest) }
  }, [memory])
  const busy = going.length + work.length > 0
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background lg:flex-row lg:overflow-hidden">
      <section aria-label="Dual Input" className="flex shrink-0 flex-col border-hairline lg:w-[clamp(22rem,28vw,40rem)] lg:overflow-y-auto lg:border-r">
        <div className="rise px-5 pb-6 pt-6 lg:px-6 lg:pb-8 lg:pt-7">
          <h1 className="text-2xl font-semibold leading-[1.3] tracking-[-0.017em]">Dual Input</h1>
          <p className="mt-2 text-pretty text-[15px] leading-relaxed text-muted">
            A shared cockpit for Microsoft Flight Simulator 2024: pilots on their own PCs fly one aircraft together. This is a repository of knowledge on it, constantly kept up to date by AI agents. Even if you're not a developer, feel free to look around.
          </p>
          <AskAnAi />
          {GROUPS.map(({ group, name }) => (
            <PartList key={group} title={name} memory={memory} parts={tops(memory, group)} overview={group === "architecture" ? memory.parts.get("architecture") : undefined} open={open} />
          ))}
        </div>
      </section>

      {/* One under another until two fit side by side, and three only where each is wide enough to read in. */}
      <div
        className={`flex min-w-0 flex-1 flex-col gap-2.5 p-2.5 lg:gap-3 lg:overflow-y-auto lg:p-4 min-[88rem]:grid min-[88rem]:grid-cols-2 min-[88rem]:grid-rows-2 min-[88rem]:overflow-hidden min-[110rem]:grid-rows-1 ${busy ? "min-[110rem]:grid-cols-3" : "min-[110rem]:grid-cols-[15rem_minmax(0,1fr)_minmax(0,1fr)]"}`}
      >
        <Panel at={0} icon={CirclePlay} title="Being worked on" className="min-[88rem]:row-span-2 min-[110rem]:row-span-1">
          {going.length > 0 && (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))] gap-2 px-2 py-0.5">
              {going.map((project) => (
                <ProjectCard key={project.file} memory={memory} project={project} onClick={() => open(project)} />
              ))}
            </ul>
          )}
          <ul className="px-1.5 empty:hidden not-first:pt-1.5">
            {work.map((note) => (
              <NoteRow key={note.file} memory={memory} note={note} onPick={open} />
            ))}
          </ul>
          {!busy && <p className="px-4 py-1.5 text-[13px] text-faint">Nothing right now</p>}
          {later.length > 0 && (
            <>
              <h3 className="px-4 pb-1 pt-4 text-xs text-faint">Later</h3>
              <ul className="px-1.5 pb-[5px]">
                {later.map((project) => (
                  <NoteRow key={project.file} memory={memory} note={project} onPick={open} />
                ))}
              </ul>
            </>
          )}
        </Panel>
        <Panel at={1} icon={ListTodo} title="Open" count={waiting.length} more="All items" onMore={() => go({ view: "items" })}>
          <ul className="px-1.5 empty:hidden">
            {waiting.map((note) => (
              <NoteRow key={note.file} memory={memory} note={note} onPick={open} />
            ))}
          </ul>
          {minor > 0 && <p className="px-4 pb-2 pt-1.5 text-[13px] text-faint">And {minor} minor</p>}
        </Panel>
        <Panel at={2} icon={GitCommitHorizontal} title="Landed lately" says={`In the last ${LATELY_DAYS} days`} more="All changes" onMore={() => go({ view: "changes" })}>
          <ul className="px-1.5 empty:hidden">
            {landed.map((note) => (
              <NoteRow key={note.file} memory={memory} note={note} dated onPick={open} />
            ))}
          </ul>
          {landed.length === 0 && <p className="px-4 py-1.5 text-[13px] text-faint">Nothing in the last {LATELY_DAYS} days</p>}
        </Panel>
      </div>
      <Opened memory={memory} place={place} rows={[...work, ...waiting, ...landed]} go={go} open={open} />
    </div>
  )
}

/** One area of the page, with its own scroll. */
function Panel({ more, onMore, children, className = "", ...area }: { more?: string; onMore?: () => void } & Omit<Parameters<typeof Area>[0], "action">) {
  return (
    <Area
      {...area}
      className={`w-full shrink-0 lg:max-h-[80vh] min-[88rem]:max-h-full min-[88rem]:self-start ${className}`}
      action={
        more && (
          <button type="button" onClick={onMore} className="group flex items-center gap-1.5 text-muted hover:text-foreground">
            {more} <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={1.75} />
          </button>
        )
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto py-1.5">{children}</div>
    </Area>
  )
}

/**
 * For a reader who'd rather ask than read. An AI tool can't run this page, so the page's HTML sends it to
 * llms.txt, where it reads the same notes as plain text.
 */
function AskAnAi() {
  const [said, press] = useCopy()
  const Icon = said === "copied" ? Check : said === "failed" ? X : Copy
  return (
    <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted">
      <Sparkles className="mr-1.5 inline size-4 -translate-y-px text-primary" strokeWidth={1.75} />
      <span className="font-medium text-foreground">Ask an AI about it.</span> This page has an index for AI tools. Try pasting{" "}
      <button type="button" onClick={() => press("https://memory.dualinput.app")} title={said === "copied" ? "Copied" : said === "failed" ? "Couldn't copy" : "Copy the address"} className="inline-flex items-baseline gap-1 rounded-lg bg-hover px-1.5 hover:bg-border hover:text-foreground">
        memory.dualinput.app
        <Icon key={said} className={`size-3 self-center ${said === "copied" ? "text-success" : said === "failed" ? "text-trouble" : "text-faint"} ${said ? "zoom-in" : ""}`} strokeWidth={said ? 2.25 : 1.75} />
      </button>{" "}
      and asking a question.
    </p>
  )
}
