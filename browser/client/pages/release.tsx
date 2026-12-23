// One release on a page of its own, for a link from the release's notes on GitHub: what went out in it, each
// change with what it said, and the change itself a click away. It leaves out the sidebar and every other
// release, so it reads as release notes, and links back to the rest. Each change is under the people who'd
// notice it, as its `for` says, so a pilot and a profile author each find their part, and what neither
// would notice is folded away at the end.

import { ArrowRight, Brain, ChevronRight, Tag } from "lucide-react"
import { type MouseEvent, useMemo } from "react"

import { list, type Memory, type Note, text } from "../../../src/notes.ts"
import { address, type Place } from "../app.tsx"
import { day, plain, Title } from "../kit/kinds.tsx"
import { arriving, CARD } from "../kit/kit.tsx"
import { Opened, opens, useArrows } from "../kit/rows.tsx"
import { releases } from "../live.tsx"
import { Away, AWAY, CODE } from "../note/note.tsx"
import { landedLast } from "./changes.tsx"

/** What the address calls the release that isn't made yet. */
export const UPCOMING = "upcoming"

export function ReleasePage({ memory, version, place, go, open }: { memory: Memory; version: string; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  useArrows()
  const upcoming = version === UPCOMING
  const made = releases.all.find((release) => release.version === version)
  const changes = useMemo(() => [...memory.notes.values()].filter((note) => note.kind === "change" && (upcoming ? !releases.of[note.file] : releases.of[note.file] === version)).sort(landedLast), [memory, version, upcoming])
  const home = (to: Partial<Place>) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    go(to)
  }
  const all: Place = { view: "changes", ...(upcoming ? {} : { release: version }) }
  const { sections, behind, order } = useMemo(() => {
    const of = (reader: string) => changes.filter((note) => list(note.header["for"]).includes(reader))
    const sections = [
      { name: "Pilots", notes: of("pilots") },
      { name: "Profile authors", notes: of("profile authors") },
    ].filter(({ notes }) => notes.length > 0)
    const behind = changes.filter((note) => list(note.header["for"]).length === 0)
    // A change for both is in both, and its sheet steps through each change once, in the order the page shows them.
    return { sections, behind, order: [...new Set([...sections.flatMap(({ notes }) => notes), ...behind])] }
  }, [changes])
  const card = (note: Note, i: number) => <Change key={note.file} memory={memory} note={note} at={i} onPick={() => go({ note: note.name })} />
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="mx-auto flex h-14 w-full max-w-[46rem] shrink-0 items-center gap-2.5 px-6">
        <a href="/" onClick={home({ view: "overview", note: undefined })} className="flex items-center gap-2.5 text-sm font-semibold">
          <Brain className="size-[21px] text-primary" strokeWidth={2.1} />
          Dual Input Memory
        </a>
        <a href={address(all)} onClick={home(all)} className="group ml-auto flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground">
          All changes <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={1.75} />
        </a>
      </header>
      {made || upcoming ? (
        <article className="rise mx-auto w-full max-w-[46rem] px-6 pb-20 pt-10">
          <p className="flex items-center gap-2 text-[13px] text-muted">
            <Tag className={`size-4 ${upcoming ? "text-faint" : "text-primary"}`} strokeWidth={1.75} />
            {upcoming ? "Upcoming release" : version === releases.all[0]?.version ? "Latest release" : "Release"}
          </p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.02em]">{upcoming ? "What's coming in Dual Input" : `Dual Input ${version}`}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-muted">
            {made && <span>Released {day(made.date)}</span>}
            {upcoming && <span>Not released yet</span>}
            <span aria-hidden className="h-3.5 w-px bg-line" />
            <span>{changes.length === 1 ? "1 change" : `${changes.length} changes`}</span>
            {made && (
              <>
                <span aria-hidden className="h-3.5 w-px bg-line" />
                <a {...AWAY} href={`${CODE}/releases/tag/${version}`} className="flex items-center gap-1.5 hover:text-foreground">
                  Download it on GitHub <Away />
                </a>
              </>
            )}
          </p>
          {changes.length === 0 ? (
            <p className="mt-10 text-[14px] text-faint">{upcoming ? "Nothing has landed since the last release." : "No change in the memory went out in this release."}</p>
          ) : (
            <>
              {sections.map(({ name, notes }) => (
                <section key={name} className="mt-11">
                  <h2 className="mb-3.5 text-lg font-semibold tracking-[-0.01em]">{name}</h2>
                  <ul className="grid gap-3">{notes.map(card)}</ul>
                </section>
              ))}
              {behind.length > 0 && (
                <details className="group/behind mt-11">
                  <summary className="flex w-fit cursor-pointer list-none items-center gap-2 text-[14px] text-muted hover:text-foreground [&::-webkit-details-marker]:hidden">
                    <ChevronRight className="size-4 transition-transform duration-150 group-open/behind:rotate-90" strokeWidth={1.75} />
                    Behind the scenes
                    <span className="text-[13px] tabular-nums text-faint">{behind.length}</span>
                  </summary>
                  <p className="ml-6 mt-1.5 text-[13px] text-faint">What neither pilots nor profile authors would notice, such as our code's own tests and tools.</p>
                  <ul className="mt-3.5 grid gap-3">{behind.map(card)}</ul>
                </details>
              )}
            </>
          )}
        </article>
      ) : (
        <p className="m-auto text-[13.5px] text-muted">There's no release at this address.</p>
      )}
      <Opened memory={memory} place={place} rows={order} go={go} open={open} />
    </div>
  )
}

/** A change as release notes tell it: its title, what it's about, and what it says first. A click opens the rest. */
function Change({ memory, note, at, onPick }: { memory: Memory; note: Note; at: number; onPick: () => void }) {
  return (
    <li onClick={opens(onPick)} style={arriving(at)} className={`rise group relative cursor-pointer px-5 pb-4 pt-3.5 hover:border-faint ${CARD}`}>
      <span className="flex items-baseline gap-3">
        <button
          type="button"
          data-item={note.name}
          className="min-w-0 flex-1 text-pretty text-left text-[15px] font-medium leading-[1.45] after:absolute after:inset-0 after:rounded-[10.4px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary"
        >
          <Title>{note.title}</Title>
        </button>
        <span className="max-w-[40%] shrink-0 truncate text-xs text-faint max-sm:hidden">{note.about.map((name) => text(memory.parts.get(name)?.header["name"]) || name).join(" · ")}</span>
      </span>
      <span className="mt-1.5 block text-pretty text-[14px] leading-[1.6] text-muted">{plain(note.body.split(/\n\s*\n/)[0] ?? "")}</span>
    </li>
  )
}
