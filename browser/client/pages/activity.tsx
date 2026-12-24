// What happened to the memory's notes, day by day, newest first: each note a day touched, once, with what
// happened to it, and a new note under the day it's about. It comes from what each of the memory's commits
// did to its notes (browser/notes-history.ts), so it's as new as the last commit.

import { ChevronRight, CircleX } from "lucide-react"
import { type ReactNode, useEffect, useMemo, useState } from "react"

import { isDropped, type Memory, type Note, text } from "../../../src/notes.ts"
import type { MemoryCommit, What } from "../../notes-history.ts"
import { PageName, type Place } from "../app.tsx"
import { ICON, KindIcon, plain, STATUS, Title } from "../kit/kinds.tsx"
import { arriving, CARD, Room } from "../kit/kit.tsx"
import { Opened, opens, useArrows } from "../kit/rows.tsx"
import { Day } from "./changes.tsx"

/** One note on one day. */
interface Touched {
  file: string
  /** The note as it is today, unless it's gone. */
  note?: Note
  /** Its title then, for a note that's gone. */
  title: string
  kind: string
  /** What each of that day's commits did to it, newest first. */
  events: What[][]
}

/** How much a reader needs to see what happened, most first, which orders a day's notes. */
const WEIGHT: Record<What["type"], number> = { dropped: 6, rewritten: 5, status: 4, new: 3, renamed: 2, gone: 2, edited: 1 }
const weight = (touched: Touched) => Math.max(...touched.events.flat().map(({ type }) => WEIGHT[type]))

/** Each day, newest first, with the notes it touched. */
function days(commits: MemoryCommit[], memory: Memory): { date: string; notes: Touched[] }[] {
  const by = new Map<string, Map<string, Touched>>()
  for (const commit of commits) {
    for (const { file, title, kind, day: date, what } of commit.notes) {
      const day = by.get(date) ?? by.set(date, new Map()).get(date)!
      const touched = day.get(file) ?? day.set(file, { file, note: memory.at(file), title, kind, events: [] }).get(file)!
      touched.events.push(what)
    }
  }
  return [...by].sort(([a], [b]) => b.localeCompare(a)).map(([date, notes]) => ({ date, notes: [...notes.values()].sort((a, b) => weight(b) - weight(a)) }))
}

/** What happened to a note on one day, put together from its commits. */
function told(touched: Touched) {
  const all = touched.events.flat()
  const of = <T extends What["type"]>(type: T) => all.filter((what): what is Extract<What, { type: T }> => what.type === type)
  // The commits are newest first, so a day's first status is at the end.
  const statuses = of("status")
  const status = statuses.length > 0 && statuses.at(-1)!.from !== statuses[0]!.to ? { from: statuses.at(-1)!.from, to: statuses[0]!.to } : undefined
  const edits = touched.events.filter((what) => what.every((one) => one.type === "edited"))
  return {
    fresh: of("new").length > 0,
    status,
    // A note rewritten more than once in a day reads from what it said that morning to what it says that night.
    was: of("rewritten").at(-1)?.was,
    now: of("rewritten")[0]?.now ?? [],
    rewritten: of("rewritten").length,
    dropped: of("dropped")[0],
    gone: of("gone").length > 0,
    edits: edits.length,
    grew: of("edited").reduce((sum, { grew }) => sum + grew, 0),
  }
}

export function Activity({ memory, place, go, open }: { memory: Memory; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  useArrows()
  const [commits, setCommits] = useState<MemoryCommit[] | "failed">()
  useEffect(() => {
    fetch("/api/activity.json")
      .then((response) => response.json() as Promise<MemoryCommit[]>)
      .then(setCommits, () => setCommits("failed"))
  }, [])
  const all = useMemo(() => (Array.isArray(commits) ? days(commits, memory) : []), [commits, memory])
  const rows = useMemo(() => [...new Set(all.flatMap(({ notes }) => notes.flatMap(({ note }) => (note ? [note] : []))))], [all])
  return (
    <section aria-label="Activity" className="flex min-w-0 flex-1 flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 lg:px-4">
        <PageName name="Activity" />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 lg:px-4">
        <div className="max-w-[56rem]">
          {commits === "failed" && <p className="pl-1 text-[13px] text-faint">The memory's history couldn't be read.</p>}
          {all.length > 0 && <Lately days={all} />}
          <ol className="relative grid grid-cols-1 gap-2.5 before:absolute before:bottom-8 before:left-[78px] before:top-6 before:w-px before:bg-line max-sm:before:left-[62px]">
            {all.map(({ date, notes }, i) => (
              <li key={date} style={arriving(i)} className="rise relative pl-[96px] max-sm:pl-[78px]">
                <Day date={date} picked={false} />
                <DayCard notes={notes} open={open} />
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Opened memory={memory} place={place} rows={rows} go={go} open={open} />
    </section>
  )
}

/** What the last seven days did, in counts. */
function Lately({ days: all }: { days: { date: string; notes: Touched[] }[] }) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-CA")
  const notes = all.filter(({ date }) => date > since).flatMap(({ notes }) => notes.map((touched) => ({ touched, ...told(touched) })))
  const count = (test: (one: (typeof notes)[number]) => boolean) => notes.filter(test).length
  const fresh = KINDS.map(([kind, one, many]) => [count(({ fresh, touched }) => fresh && touched.kind === kind), one, many] as const).filter(([n]) => n > 0)
  const said = [
    fresh.map(([n, one, many]) => `${n} new ${n === 1 ? one : many}`).join(", "),
    ...([
      [count(({ rewritten }) => rewritten > 0), "answer changed", "answers changed"],
      [count(({ status }) => status !== undefined), "item moved on", "items moved on"],
      [count(({ dropped }) => dropped !== undefined), "dropped", "dropped"],
      [count(({ fresh, rewritten, status, dropped, edits }) => !fresh && !rewritten && !status && !dropped && edits > 0), "edited", "edited"],
    ] as const).map(([n, one, many]) => (n > 0 ? `${n} ${n === 1 ? one : many}` : "")),
  ].filter(Boolean)
  return (
    <p className="mb-4 pl-1 text-pretty text-[13px] leading-relaxed text-muted">
      <span className="text-faint">In the last 7 days:</span> {said.join(" · ") || "nothing"}
    </p>
  )
}

/** Each kind, as one of it and as many are called in a sentence. */
const KINDS: [kind: string, one: string, many: string][] = [
  ["finding", "finding", "findings"],
  ["decision", "decision", "decisions"],
  ["how it works", "how-it-works note", "how-it-works notes"],
  ["item", "item", "items"],
  ["project", "project", "projects"],
  ["change", "change", "changes"],
  ["overview", "part", "parts"],
  ["", "note", "notes"],
]

/** Every note a day touched, however many. */
function DayCard({ notes, open }: { notes: Touched[]; open: (note: Note) => void }) {
  return (
    <ul className={`${CARD} px-1 py-1.5`}>
      {notes.map((touched) => (
        <NoteDay key={touched.file} touched={touched} open={open} />
      ))}
    </ul>
  )
}

/**
 * One note on one day: its title, and a chip for each thing that happened to it. What its answer says now and said
 * before, and why it was dropped, wait folded under the title, so a day's list stays a list of titles.
 */
function NoteDay({ touched, open }: { touched: Touched; open: (note: Note) => void }) {
  const [unfolded, setUnfolded] = useState(false)
  const { note } = touched
  const day = told(touched)
  // A part's title is the first sentence of what it says, and lists call it by its name.
  const title = note ? (note.isPart ? text(note.header["name"]) : note.title) : touched.title
  const times = (n: number) => (n > 1 ? ` ${n} times` : "")
  const chips: ReactNode[] = []
  if (day.fresh) chips.push(<Chip key="new" tone="primary">New {KINDS.find(([kind]) => kind === touched.kind)?.[1] ?? "note"}</Chip>)
  if (day.status) chips.push(<StatusMove key="status" {...day.status} />)
  if (day.rewritten > 0) chips.push(<Chip key="rewritten" tone="warning">{`${["how it works", "decision", "finding"].includes(touched.kind) ? "Answer changed" : "Rewritten"}${times(day.rewritten)}`}</Chip>)
  if (day.dropped) {
    chips.push(
      <Chip key="dropped" tone="plain">
        <CircleX className="size-3.5 text-faint" strokeWidth={1.75} />
        Dropped
      </Chip>,
    )
  }
  if (day.gone) chips.push(<Faint key="gone">Deleted</Faint>)
  // A note that's new that day was written then, so what came after it that day is part of writing it.
  if (!day.fresh && day.edits > 0) chips.push(<Faint key="edits">{`${day.grew > 0 ? "Added to" : "Edited"}${times(day.edits)}`}</Faint>)
  // It says what's folded under it, so a reader knows whether to open it.
  const folded = [day.was !== undefined ? "what changed" : "", day.dropped?.why ? "why it was dropped" : ""].filter(Boolean).join(", and ")
  const tag = <span className="flex flex-wrap items-center gap-1.5 sm:justify-end">{chips}</span>
  const Icon = ICON[touched.kind] ?? ICON["overview"]!
  return (
    <li>
      <div onClick={note ? opens(() => open(note)) : undefined} className={`relative flex items-start gap-2.5 rounded-2xl px-3 py-1.5 ${note ? "cursor-pointer hover:bg-hover" : ""}`}>
        {note ? <KindIcon note={note} className="mt-0.5" /> : <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-faint" strokeWidth={1.75} />}
        <span className="min-w-0 flex-1 text-pretty text-[13.5px] leading-[1.45]">
          <button
            type="button"
            data-item={note?.name}
            disabled={!note}
            className={`text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary ${!note ? "text-muted" : isDropped(note) ? "text-muted line-through" : ""}`}
          >
            <Title>{title}</Title>
          </button>
          {/* A phone has no room beside the title, so what happened goes under it. */}
          <span className="mt-1 flex sm:hidden">{tag}</span>
          {folded && (
            <button type="button" onClick={() => setUnfolded(!unfolded)} aria-expanded={unfolded} className="relative z-10 mt-0.5 flex items-center gap-1 text-xs text-faint hover:text-foreground">
              <ChevronRight className={`size-3.5 transition-transform duration-150 ${unfolded ? "rotate-90" : ""}`} strokeWidth={2} />
              {folded[0]?.toUpperCase() + folded.slice(1)}
            </button>
          )}
        </span>
        <span className="shrink-0 pt-px max-sm:hidden">{tag}</span>
      </div>
      {folded && (
        <Room open={unfolded}>
          {/* Its line runs down from the middle of the note's icon, which is 12px into the row and 16px wide, and its text starts where the title does. */}
          <div className="mb-1.5 ml-[19.5px] mr-3 grid gap-1.5 border-l border-hairline pl-[17.5px] text-pretty text-[13px] leading-[1.5] text-muted">
            {/* What it says now comes first, since what it said before means little without it. What that day wrote is brighter than what it left. */}
            {day.now.length > 0 && (
              <p>
                <span className="text-faint">Now: </span>
                {day.now.map(([sentence, written], i) => (
                  <span key={i} className={written ? "text-body" : ""}>
                    {i > 0 && " "}
                    <Title>{plain(sentence)}</Title>
                  </span>
                ))}
              </p>
            )}
            {day.was !== undefined && (
              <p>
                <span className="text-faint">Before: </span>
                <Title>{plain(day.was)}</Title>
              </p>
            )}
            {day.dropped?.why && (
              <p>
                <span className="text-faint">Why it was dropped: </span>
                <Title>{plain(day.dropped.why)}</Title>
              </p>
            )}
          </div>
        </Room>
      )}
    </li>
  )
}

/**
 * Something that happened to a note, beside its title. The kit's status chips have their color at 15% behind them,
 * and a day lists so many that these are softer, at the 10% the memory's own marks have. One with no color is the
 * kit's faint chip.
 */
function Chip({ tone, children }: { tone: "primary" | "warning" | "plain"; children: ReactNode }) {
  const look = { primary: "bg-primary/10 text-primary", warning: "bg-warning/10 text-warning", plain: "bg-foreground/5 text-muted" }[tone]
  return <span className={`flex h-5 items-center gap-1 whitespace-nowrap rounded-3xl px-2 text-[11px] font-medium ${look}`}>{children}</span>
}

/** An edit, which happens to a note most days, so it's told without a chip. */
function Faint({ children }: { children: string }) {
  return <span className="whitespace-nowrap text-xs text-faint">{children}</span>
}

/** An item's or a project's move, from its status that morning to its status that night. */
function StatusMove({ from, to }: { from: string; to: string }) {
  const [was, now] = [STATUS[from], STATUS[to]]
  return (
    <Chip tone="plain">
      {was && <was.icon className={`size-3.5 ${was.color}`} strokeWidth={1.75} />}
      {was?.name ?? from}
      <span className="text-faint">→</span>
      {now && <now.icon className={`size-3.5 ${now.color}`} strokeWidth={1.75} />}
      {now?.name ?? to}
    </Chip>
  )
}
