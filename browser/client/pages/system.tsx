// The page of a part: what it is on the left, and everything known about it beside that, by kind.

import { ArrowLeft } from "lucide-react"
import { useMemo } from "react"

import { byStatus, GROUPS, rank, resting } from "../../../src/find.ts"
import { isOpen, isQuestion, isWork, list, type Memory, newest, type Note, parentOf, split, text } from "../../../src/notes.ts"
import type { Place } from "../app.tsx"
import { ICON, MANY, ORDER, Title } from "../kit/kinds.tsx"
import { Area, Columns, Switch } from "../kit/kit.tsx"
import { CodeFiles, History, Prose, Related, Section } from "../note/note.tsx"
import { NoteRow, Opened, useArrows } from "../kit/rows.tsx"

/** How many of a kind show beside the others, before its own view has them all. */
const SOME = 12

interface Props {
  memory: Memory
  part: Note
  place: Place
  go: (to: Partial<Place>, replace?: boolean) => void
  open: (to: Note) => void
}

export function SystemPage({ memory, part, place, go, open }: Props) {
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
  // A link can name a kind the part has nothing of anymore, such as items that are all done, and then every kind shows.
  const only = groups.find(({ kind }) => kind === place.kind)
  const shown = only ? [only] : groups.map(({ kind, notes }) => ({ kind, notes: notes.length > SOME + 3 && groups.length > 1 ? notes.slice(0, SOME) : notes }))
  const counts = new Map(groups.map(({ kind, notes }) => [kind, notes.length]))
  const rows = shown.flatMap(({ notes }) => notes)
  const parent = memory.parts.get(parentOf(part.name) ?? "")
  const group = GROUPS[rank(part.name)]?.name
  // The overview's text links to most of the parts inside it, so only the others are listed.
  const inside = memory.below(part.name).filter((below) => !part.links.includes(below.file))
  const also = list(part.header["also"])
  const [gist, rest] = split(part.body)
  const { links } = resting(memory, part)
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background lg:flex-row lg:overflow-hidden">
      <section aria-label={text(part.header["name"])} className="flex shrink-0 flex-col border-hairline lg:w-[clamp(25rem,35vw,44rem)] lg:border-r">
        <header className="flex h-12 shrink-0 items-center gap-1 px-2 lg:mt-1 lg:px-4">
          {parent ? (
            <button type="button" onClick={() => open(parent)} className="flex h-8 items-center gap-1.5 rounded-2xl px-2 text-[13px] text-muted hover:bg-hover hover:text-foreground">
              <ArrowLeft className="size-4" strokeWidth={1.75} /> {text(parent.header["name"])}
            </button>
          ) : (
            // Architecture's own page is named for its group already.
            group !== text(part.header["name"]) && <span className="px-2 text-[13px] text-faint">{group}</span>
          )}
        </header>
        <div className="rise min-h-0 flex-1 px-5 pb-8 pt-2 lg:overflow-y-auto lg:px-6 lg:pb-16">
          <h1 className="text-balance text-2xl font-semibold leading-[1.3] tracking-[-0.017em]">{text(part.header["name"])}</h1>
          {also.length > 0 && <p className="mt-2 text-pretty text-[13px] leading-relaxed text-faint">Related words: {also.join(", ")}</p>}
          {/* What it is, for a reader who only met its name and wants to go back to what they were reading. */}
          {gist && <Prose memory={memory} note={part} source={gist} open={open} className="mt-4 rounded-4xl bg-primary/10 px-4 py-3 !text-foreground" />}
          {rest && <Prose memory={memory} note={part} source={rest} open={open} className="mt-5" />}
          <PartList title="Inside it" memory={memory} parts={inside} open={open} />
          <CodeFiles note={part} />
          {part.history.length > 0 && <History memory={memory} note={part} open={open} />}
          <Related title="Mentioned in" notes={links.filter((note) => note.isPart)} open={open} />
        </div>
      </section>

      <section aria-label="Its notes" className="flex min-w-0 flex-1 flex-col max-lg:shrink-0">
        <header className="flex h-14 shrink-0 items-center overflow-x-auto px-3 [scrollbar-width:none] lg:px-4">
          {groups.length > 1 && (
            <Switch
              label="Kind"
              value={only?.kind ?? "all"}
              onChange={(to) => go({ kind: to === "all" ? undefined : to }, true)}
              options={[{ kind: "all", count: groups.reduce((sum, { notes }) => sum + notes.length, 0) }, ...groups.map(({ kind, notes }) => ({ kind, count: notes.length }))].map(({ kind, count }) => ({
                name: kind,
                words: (
                  <>
                    {MANY[kind] ?? "All"}
                    <span className="text-xs font-normal tabular-nums text-faint">{count}</span>
                  </>
                ),
              }))}
            />
          )}
        </header>
        <div className={`min-h-0 flex-1 px-3 pb-6 lg:overflow-y-auto lg:px-4 ${groups.length > 1 ? "" : "lg:-mt-10"}`}>
          {rows.length === 0 && <p className="px-3 text-[13px] text-faint">Nothing written yet.</p>}
          <Columns
            key={place.kind}
            least={540}
            areas={shown.map(({ kind, notes }) => ({
              key: kind,
              // A question has its answer below it, on a line or two.
              size: notes.reduce((sum, note) => sum + (isQuestion(note) ? 2 : 1), 0),
              area: (at) => (
                <Area at={at} icon={ICON[kind]} title={MANY[kind] ?? kind} count={counts.get(kind)}>
                  <ul className="p-1.5">
                    {notes.map((note) => (
                      <NoteRow key={note.file} memory={memory} note={note} inside={part.name} dated={kind === "change"} onPick={open} />
                    ))}
                  </ul>
                  {notes.length < (counts.get(kind) ?? 0) && (
                    <button type="button" onClick={() => go({ kind }, true)} className="mx-1.5 mb-1.5 rounded-2xl px-3 py-1.5 text-left text-[13px] text-muted hover:bg-hover hover:text-foreground">
                      Show all {counts.get(kind)}
                    </button>
                  )}
                </Area>
              ),
            }))}
          />
        </div>
      </section>
      <Opened memory={memory} place={place} rows={rows} go={go} open={open} />
    </div>
  )
}

/** Parts by name, each with what it is and how many notes it has. */
export function PartList({ title, memory, parts, overview, open }: { title: string; memory: Memory; parts: Note[]; overview?: Note; open: (to: Note) => void }) {
  if (parts.length === 0) return null
  return (
    <Section title={title}>
      <ul className="-mx-2.5">
        {(overview ? [overview, ...parts] : parts).map((part) => (
          <li key={part.name}>
            <button type="button" onClick={() => open(part)} className="flex w-full items-baseline gap-3 rounded-2xl px-2.5 py-1.5 text-left text-[13.5px] leading-[1.5] hover:bg-hover">
              <span className="w-28 shrink-0 font-medium">{part === overview ? "Overview" : text(part.header["name"])}</span>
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
