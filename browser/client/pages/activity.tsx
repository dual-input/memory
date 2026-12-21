// What happened to the memory's notes, day by day, newest first: each note a day touched, once, with what
// happened to it, and the commits that did it on a click. It comes from what each of the memory's commits
// did to its notes (browser/activity.ts), so it's as new as the last commit.

import { ChevronRight, CircleX } from "lucide-react"
import { type ReactNode, useEffect, useMemo, useState } from "react"

import { isDropped, type Memory, type Note } from "../../../src/notes.ts"
import type { MemoryCommit, What } from "../../activity.ts"
import { PageName, type Place } from "../app.tsx"
import { ICON, KindIcon, plain, STATUS, Title } from "../kit/kinds.tsx"
import { arriving, CARD, Room } from "../kit/kit.tsx"
import { Opened, opens, useArrows } from "../kit/rows.tsx"
import { AWAY } from "../note/note.tsx"
import { Day } from "./changes.tsx"

const MEMORY = "https://github.com/dual-input/memory/commit"

/** How many of a day's notes show before the rest are asked for, since the day the old record moved in touched hundreds. */
const FIRST = 12

/** One note on one day: everything that day's commits did to it, newest first. */
interface Touched {
  file: string
  /** The note as it is today, unless it's gone. */
  note?: Note
  /** Its title then, for a note that's gone. */
  title: string
  kind: string
  events: { commit: MemoryCommit; what: What[]; title: string }[]
}

/** How much a reader needs to see what happened, most first, which orders a day's notes. */
const WEIGHT: Record<What["type"], number> = { dropped: 6, rewritten: 5, status: 4, new: 3, renamed: 2, gone: 2, edited: 1 }
const weight = (touched: Touched) => Math.max(...touched.events.flatMap(({ what }) => what.map(({ type }) => WEIGHT[type])))

/** Each day, newest first, with the notes it touched. */
function days(commits: MemoryCommit[], memory: Memory): { date: string; notes: Touched[] }[] {
  const by = new Map<string, Map<string, Touched>>()
  for (const commit of commits) {
    const date = commit.at.slice(0, 10)
    const day = by.get(date) ?? by.set(date, new Map()).get(date)!
    for (const { file, title, kind, what } of commit.notes) {
      const touched = day.get(file) ?? day.set(file, { file, note: memory.at(file), title, kind, events: [] }).get(file)!
      touched.events.push({ commit, what, title })
    }
  }
  return [...by].map(([date, notes]) => ({ date, notes: [...notes.values()].sort((a, b) => weight(b) - weight(a)) }))
}

/** What happened to a note on one day, put together from its commits. */
function told(touched: Touched) {
  const all = touched.events.flatMap(({ what }) => what)
  const of = <T extends What["type"]>(type: T) => all.filter((what): what is Extract<What, { type: T }> => what.type === type)
  // The commits are newest first, so a day's first status is at the end.
  const statuses = of("status")
  const status = statuses.length > 0 && statuses.at(-1)!.from !== statuses[0]!.to ? { from: statuses.at(-1)!.from, to: statuses[0]!.to } : undefined
  const edits = touched.events.filter(({ what }) => what.every((one) => one.type === "edited"))
  return {
    fresh: of("new").length > 0,
    status,
    was: [...new Set(of("rewritten").map(({ was }) => was))],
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
          <ol className="relative grid gap-2.5 before:absolute before:bottom-8 before:left-[78px] before:top-6 before:w-px before:bg-line max-sm:before:left-[62px]">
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

function DayCard({ notes, open }: { notes: Touched[]; open: (note: Note) => void }) {
  const [all, setAll] = useState(false)
  const shown = all ? notes : notes.slice(0, FIRST)
  return (
    <div className={`${CARD} px-1 py-1.5`}>
      <ul>
        {shown.map((touched) => (
          <NoteDay key={touched.file} touched={touched} open={open} />
        ))}
      </ul>
      {notes.length > FIRST && (
        <button type="button" onClick={() => setAll(!all)} className="mx-3 mb-1 mt-0.5 flex items-center gap-1 text-xs text-muted hover:text-foreground">
          <ChevronRight className={`size-3.5 transition-transform duration-150 ${all ? "rotate-90" : ""}`} strokeWidth={2} />
          {all ? `Show the first ${FIRST}` : `Show all ${notes.length} notes`}
        </button>
      )}
    </div>
  )
}

/**
 * One note on one day, told by the one thing a reader most needs to know of it: that it's new, that it was dropped,
 * that its answer or its status changed, or that it was added to. Only a changed answer or a drop says more, in a
 * line below. The commits that did it are behind the arrow at the end.
 */
function NoteDay({ touched, open }: { touched: Touched; open: (note: Note) => void }) {
  const [story, setStory] = useState(false)
  const { note, events } = touched
  const day = told(touched)
  const title = note ? note.title : touched.title
  const times = (n: number) => (n > 1 ? ` ${n} times` : "")
  // A note that's new that day was written then, so what else happened to it that day is part of writing it, unless it was dropped.
  const [tag, line]: [ReactNode, [label: string, words: string]?] = day.dropped
    ? [
        <Said className="text-faint">
          <CircleX className="size-3.5" strokeWidth={1.75} />
          Dropped
        </Said>,
        day.dropped.why ? ["Why:", day.dropped.why] : undefined,
      ]
    : day.fresh
      ? [<Said className="text-primary">New {KINDS.find(([kind]) => kind === touched.kind)?.[1] ?? "note"}</Said>]
      : day.status
        ? [<StatusMove {...day.status} />]
        : day.rewritten > 0
          ? [<Said className="text-warning">{`${["how it works", "decision", "finding"].includes(touched.kind) ? "Answer changed" : "Rewritten"}${times(day.rewritten)}`}</Said>, day.was[0] ? ["Before:", day.was[0]] : undefined]
          : day.gone
            ? [<Said className="text-faint">Deleted</Said>]
            : [<Said className="font-normal text-faint">{`${day.grew > 0 ? "Added to" : "Edited"}${times(day.edits)}`}</Said>]
  const Icon = ICON[touched.kind] ?? ICON["overview"]!
  return (
    <>
      <li onClick={note ? opens(() => open(note)) : undefined} className={`relative flex items-start gap-2.5 rounded-2xl py-1.5 pl-3 pr-1.5 ${note ? "cursor-pointer hover:bg-hover" : ""}`}>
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
          <span className="mt-0.5 flex sm:hidden">{tag}</span>
          {line && (
            <span className="mt-0.5 line-clamp-1 text-[13px] text-muted">
              <span className="text-faint">{line[0]} </span>
              <Title>{plain(line[1])}</Title>
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-0.5 pt-px">
          <span className="max-sm:hidden">{tag}</span>
          <button type="button" onClick={() => setStory(!story)} aria-expanded={story} title={story ? "Hide what did it" : events.length > 1 ? `Show the ${events.length} commits that did it` : "Show the commit that did it"} className="relative z-10 grid size-5 place-items-center rounded-lg text-faint hover:bg-hover hover:text-foreground">
            <ChevronRight className={`size-3.5 transition-transform duration-150 ${story ? "rotate-90" : ""}`} strokeWidth={2} />
          </button>
        </span>
      </li>
      <Room open={story}>
        <ol className="mb-1.5 ml-[38px] mr-3 grid gap-1 border-l border-hairline pl-3">
          {events.map(({ commit }) => (
            <li key={commit.hash} className="text-xs text-muted">
              <Commit commit={commit} />
            </li>
          ))}
        </ol>
      </Room>
    </>
  )
}

/** What happened, beside the title, in words of its color rather than a badge, so a day's list stays quiet. */
function Said({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`flex items-center gap-1 whitespace-nowrap text-xs font-medium ${className}`}>{children}</span>
}

/** A commit by when it landed, which links to it on GitHub, and what it says it did. */
function Commit({ commit }: { commit: MemoryCommit }) {
  return (
    <>
      <a {...AWAY} href={`${MEMORY}/${commit.hash}`} title="The commit on GitHub" className="relative z-10 mr-2 tabular-nums text-faint hover:text-foreground">
        {commit.at.slice(11, 16)}
      </a>
      {commit.subject}
    </>
  )
}

/** An item's or a project's move, from its status that morning to its status that night. */
function StatusMove({ from, to }: { from: string; to: string }) {
  const [was, now] = [STATUS[from], STATUS[to]]
  return (
    <Said className="text-muted">
      {was && <was.icon className={`size-3.5 ${was.color}`} strokeWidth={1.75} />}
      {was?.name ?? from}
      <span className="text-faint">→</span>
      {now && <now.icon className={`size-3.5 ${now.color}`} strokeWidth={1.75} />}
      {now?.name ?? to}
    </Said>
  )
}
