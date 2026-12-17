// Everything open, as a list or as a board, with what to show and how to group it picked at the top.
// A project's page shows its own items the same way.

import { CircleSlash2, Eye, EyeOff, Kanban, Layers2, ListFilter, Rows3, Target, X } from "lucide-react"
import { type ReactNode, useEffect, useMemo, useRef } from "react"

import { byStatus, FIRST, progress, projects, waiting } from "../../src/find.ts"
import { isMinor, isOpen, type Memory, type Note, text } from "../../src/notes.ts"
import type { Place } from "./app.tsx"
import { CopyIcon } from "./copy.tsx"
import { KindIcon, STATUS, Title, TYPE, TypeIcon, WAIT } from "./kinds.tsx"
import { Choice, Menu } from "./menu.tsx"
import { Sheet } from "./sheet.tsx"

type Layout = "list" | "board"
type Grouping = "status" | "type" | "system" | "project" | "waits"

const GROUPINGS: [Grouping, string][] = [["status", "Status"], ["type", "Type"], ["system", "System"], ["project", "Project"], ["waits", "What it waits for"]]

type Looks = typeof WAIT

interface Filter {
  title: string
  looks: Looks
  of: (memory: Memory, note: Note) => string[]
}

/** What the filter can narrow to. No name is in two of these, so the address holds only the names. */
const FILTERS: Filter[] = [
  { title: "Status", looks: STATUS, of: (_, note) => [text(note.header["status"])] },
  { title: "Type", looks: TYPE, of: (_, note) => [text(note.header["type"])] },
  { title: "Waits for", looks: WAIT, of: waits },
]

/** The projects with an item to show, and one more for the items in none. */
function inProjects(memory: Memory): Filter {
  const open = projects(memory).filter((project) => isOpen(project))
  const looks: Looks = Object.fromEntries(open.map((project) => [project.name, { icon: Target, color: "text-faint", name: project.title, says: project.title }]))
  return { title: "Project", looks: { ...looks, loose: { icon: CircleSlash2, color: "text-faint", name: "No project", says: "Belongs to no project" } }, of: (_, note) => [projectOf(note) || "loose"] }
}

const projectOf = (note: Note) => text(note.header["project"])

function waits(memory: Memory, note: Note): string[] {
  const all = waiting(memory, note)
  return all.length > 0 ? all : ["nothing"]
}

interface Group {
  key: string
  icon?: ReactNode
  name: string
  /** The system a part belongs to. */
  over?: string
  says?: string
  /** What an empty column says. */
  none?: string
  project?: Note
  notes: Note[]
}

interface Props {
  memory: Memory
  place: Place
  go: (to: Partial<Place>, replace?: boolean) => void
  open: (to: Note) => void
  /** What stands before the controls. */
  heading: (count: number) => ReactNode
  /** The project whose items these are, or every item. */
  within?: Note
}

export function Items({ memory, place, go, open, heading, within }: Props) {
  // These stay as they were last picked on this device, each on its own.
  const layout: Layout = place.as ?? (localStorage.getItem("items") === "board" ? "board" : "list")
  const apart = !within && projects(memory).length > 0
  const groupings = GROUPINGS.filter(([name]) => name !== "project" || apart)
  const by: Grouping = groupings.find(([name]) => name === (place.by ?? localStorage.getItem("items-by")))?.[0] ?? "status"
  const filters = useMemo(() => (apart ? [...FILTERS, inProjects(memory)] : FILTERS), [memory, apart])
  const hiding = (place.minor ?? localStorage.getItem("items-minor")) === "hide"
  const only = useMemo(() => new Set(place.only?.split(",").filter(Boolean)), [place.only])

  const all = useMemo(() => [...memory.notes.values()].filter((note) => note.kind === "item" && (!within || projectOf(note) === within.name)).sort(byStatus), [memory, within])
  const matching = useMemo(() => {
    const picked = filters.map(({ looks, of }) => ({ names: Object.keys(looks).filter((name) => only.has(name)), of }))
    const anyStatus = (picked[0]?.names.length ?? 0) > 0
    return all.filter((note) => (anyStatus || isOpen(note) || ((within || by === "status") && note.header["status"] === "done")) && picked.every(({ names, of }) => names.length === 0 || of(memory, note).some((name) => names.includes(name))))
  }, [all, only, by, memory, filters, within])
  const shown = useMemo(() => (hiding ? matching.filter((item) => !isMinor(item)) : matching), [matching, hiding])
  const minors = matching.filter((item) => isMinor(item) && isOpen(item)).length
  const groups = useMemo(() => group(memory, shown, by, layout, only), [memory, shown, by, layout, only])
  const rows = groups.flatMap(({ notes }) => notes)
  const note = place.note ? (memory.notes.get(place.note) ?? memory.parts.get(place.note)) : undefined

  const last = useRef<string>(undefined)
  useEffect(() => {
    if (place.note) last.current = place.note
    else if (last.current) document.querySelector<HTMLElement>(`[data-item="${last.current}"]`)?.focus()
  }, [place.note])

  const toggle = (name: string) => {
    const next = new Set(only)
    if (!next.delete(name)) next.add(name)
    go({ only: [...next].join(",") || undefined }, true)
  }
  const keep = (key: string, to: Partial<Place>, value: string) => {
    localStorage.setItem(key, value)
    go(to, true)
  }
  // The arrows move along the rows as Tab does, and Enter opens the one they're on.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[event.key]
      if (!step || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return
      const buttons = [...document.querySelectorAll<HTMLElement>("[data-item]")]
      const at = buttons.indexOf(document.activeElement as HTMLElement)
      event.preventDefault()
      buttons[Math.min(buttons.length - 1, Math.max(0, at + step))]?.focus()
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [])

  const found = { memory, by, groups, apart, open, onPick: (to: Note) => go({ note: to.name }) }
  return (
    <section aria-label="Items" className="flex min-w-0 flex-1 flex-col bg-background">
      <header className="flex shrink-0 flex-wrap items-center gap-2 px-2 pb-3 pt-2 lg:px-5 lg:pt-3">
        {heading(shown.filter((item) => only.size > 0 || isOpen(item)).length)}
        <Menu icon={ListFilter} label={<span className="max-sm:hidden">Filter</span>} on={only.size > 0}>
          {() =>
            filters.map(({ title, looks, of }) => (
              <div key={title} className="pb-1.5 last:pb-0">
                <p className="px-2 pb-1 pt-1.5 text-xs text-faint">{title}</p>
                {Object.entries(looks).map(([name, look]) => (
                  <Choice
                    key={name}
                    many
                    icon={look.icon}
                    color={look.color}
                    name={look.name}
                    says={look.says}
                    count={all.filter((item) => (title === "Status" || isOpen(item)) && of(memory, item).includes(name)).length}
                    on={only.has(name)}
                    onClick={() => toggle(name)}
                  />
                ))}
              </div>
            ))
          }
        </Menu>
        {minors > 0 && (
          <button
            type="button"
            aria-pressed={hiding}
            title="Minor items are the ones no pilot would miss"
            onClick={() => keep("items-minor", { minor: hiding ? "show" : "hide" }, hiding ? "show" : "hide")}
            className={`flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[13px] ${hiding ? "border-transparent bg-selected" : "border-border text-muted hover:border-faint hover:text-foreground"}`}
          >
            {hiding ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
            <span className="max-sm:hidden">{hiding ? `${minors} minor hidden` : "Hide minor"}</span>
          </button>
        )}
        {filters.flatMap(({ looks }) => Object.entries(looks)).map(
          ([name, look]) =>
            only.has(name) && (
              <button key={name} type="button" onClick={() => toggle(name)} title="Remove this filter" className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-selected pl-2.5 pr-2 text-[13px] hover:text-muted">
                <look.icon className={`size-4 ${look.color}`} strokeWidth={1.75} />
                {look.name}
                <X className="size-3.5 text-faint" strokeWidth={2} />
              </button>
            ),
        )}
        <span className="ml-auto" />
        <Menu
          icon={Layers2}
          right
          label={
            <span className="max-sm:hidden">
              <span className="text-faint">Grouped by </span>
              {groupings.find(([name]) => name === by)?.[1].toLowerCase()}
            </span>
          }
          on
        >
          {(close) =>
            groupings.map(([name, called]) => (
              <Choice
                key={name}
                name={called}
                on={name === by}
                onClick={() => {
                  keep("items-by", { by: name }, name)
                  close()
                }}
              />
            ))
          }
        </Menu>
        <div role="radiogroup" aria-label="Layout" className="flex h-8 rounded-lg border border-border p-[2px]">
          {([["list", "List", Rows3], ["board", "Board", Kanban]] as const).map(([name, called, Icon]) => (
            <button key={name} type="button" role="radio" aria-checked={layout === name} aria-label={called} title={called} onClick={() => keep("items", { as: name }, name)} className={`grid w-8 place-items-center rounded-md ${layout === name ? "bg-selected text-foreground" : "text-faint hover:text-foreground"}`}>
              <Icon className="size-4" strokeWidth={1.75} />
            </button>
          ))}
        </div>
      </header>
      {rows.length === 0 ? (
        <p className="m-auto text-[13px] text-faint">Nothing here matches. Take a filter off to see more.</p>
      ) : layout === "board" ? (
        <Board {...found} />
      ) : (
        <Rows {...found} />
      )}
      {note && <Sheet memory={memory} note={note} among={rows} open={open} step={(to) => go({ note: to.name }, true)} close={() => go({ note: undefined })} />}
    </section>
  )
}

interface Shown {
  memory: Memory
  groups: Group[]
  by: Grouping
  /** Whether an item says which project it's in. */
  apart: boolean
  open: (to: Note) => void
  onPick: (note: Note) => void
}

/** One line an item, the groups side by side where the window has room for more than one. */
function Rows({ groups, ...shared }: Shown) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-10 lg:px-3">
      <div className="gap-x-6" style={{ columns: `38rem ${groups.length}` }}>
        {groups.map((group) => (
          <section key={group.key} className="break-inside-avoid pb-4">
            <h2 title={group.says} className="mb-1 flex h-9 items-center gap-2.5 rounded-lg bg-panel px-3 text-[13px] font-medium">
              <GroupName memory={shared.memory} group={group} open={shared.open} />
            </h2>
            <ul>
              {group.notes.map((note) => (
                <Row key={note.file} note={note} {...shared} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function Row({ memory, by, apart, note, onPick }: Omit<Shown, "groups"> & { note: Note }) {
  const where = whereOf(memory, note, by)
  return (
    <li className="group relative flex min-h-8 items-center gap-2.5 rounded-lg px-3 py-1 hover:bg-hover">
      {by !== "status" && <KindIcon note={note} />}
      {by !== "type" && <TypeIcon note={note} className={isQuiet(note) ? "opacity-60" : ""} />}
      {/* The button covers the row, and what can be pressed on its own sits above it. */}
      <button
        type="button"
        data-item={note.name}
        onClick={() => onPick(note)}
        className={`min-w-0 text-left text-[13.5px] leading-[1.45] after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary sm:truncate ${isQuiet(note) ? "text-muted" : ""}`}
      >
        <Title>{note.title}</Title>
      </button>
      {apart && by !== "project" && <InProject memory={memory} note={note} className="max-sm:hidden" />}
      <span className="truncate text-xs text-faint max-sm:hidden">{where.join(" · ")}</span>
      <span className="ml-auto" />
      {by !== "waits" && <Waits memory={memory} note={note} />}
      <CopyIcon note={note} className="relative z-10 -my-1 hidden [@media(hover:hover)]:block" />
    </li>
  )
}

/**
 * A column a group. Each grows with what it holds and lays its cards side by side once it's wide
 * enough, so a wide monitor shows the whole board without scrolling.
 */
function Board({ groups, ...shared }: Shown) {
  return (
    <div className="flex min-h-0 flex-1 snap-x snap-mandatory gap-2.5 overflow-x-auto px-2.5 pb-2.5 sm:snap-none lg:gap-3 lg:px-4 lg:pb-4">
      {groups.map((group) => (
        <section
          key={group.key}
          aria-label={group.name}
          style={{ flexGrow: group.notes.length }}
          className={`flex min-h-0 snap-center flex-col rounded-xl bg-panel ${group.notes.length > 0 ? "shrink-0 basis-[min(19rem,86vw)]" : "min-w-32 basis-[13rem]"}`}
        >
          <h2 title={group.says} className="flex h-11 shrink-0 items-center gap-2 px-3.5 text-[13px] font-medium">
            <GroupName memory={shared.memory} group={group} open={shared.open} />
          </h2>
          {group.notes.length === 0 && <p className="px-3.5 text-[13px] text-faint">{group.none}</p>}
          <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(min(16.5rem,100%),1fr))] gap-2 overflow-y-auto px-2 pb-2">
            {group.notes.map((note) => (
              <Card key={note.file} note={note} {...shared} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Card({ memory, by, apart, note, onPick }: Omit<Shown, "groups"> & { note: Note }) {
  return (
    <li className="group relative flex flex-col gap-2 rounded-[10px] border border-border bg-raised px-3 pb-2.5 pt-2.5 hover:border-faint">
      <button
        type="button"
        data-item={note.name}
        onClick={() => onPick(note)}
        className={`text-pretty text-left text-[13.5px] leading-[1.45] after:absolute after:inset-0 after:rounded-[10px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary ${isQuiet(note) ? "text-muted" : ""}`}
      >
        <Title>{note.title}</Title>
      </button>
      {apart && by !== "project" && <InProject memory={memory} note={note} />}
      <span className="mt-auto flex h-5 items-center gap-2 text-xs text-faint">
        {by !== "status" && <KindIcon note={note} />}
        {by !== "type" && <TypeIcon note={note} className={isQuiet(note) ? "opacity-60" : ""} />}
        <span className="min-w-0 flex-1 truncate">{whereOf(memory, note, by).join(" · ")}</span>
        {by !== "waits" && <Waits memory={memory} note={note} small />}
      </span>
      <CopyIcon note={note} className="absolute right-1 top-1 z-10 hidden bg-raised [@media(hover:hover)]:block" />
    </li>
  )
}

function GroupName({ memory, group, open }: { memory: Memory; group: Group; open: (to: Note) => void }) {
  const { project } = group
  const { done, all } = project ? progress(memory, project) : { done: 0, all: 0 }
  return (
    <>
      {group.icon}
      <span className="truncate">
        {group.over && <span className="font-normal text-faint">{group.over} / </span>}
        {project ? (
          <button type="button" onClick={() => open(project)} title="Open the project" className="hover:text-primary hover:underline">
            {group.name}
          </button>
        ) : (
          group.name
        )}
      </span>
      <span className="font-normal tabular-nums text-faint">{group.notes.length}</span>
      {project && <Progress done={done} all={all} className="ml-auto" />}
    </>
  )
}

/** Only what keeps an item from being started shows, since most can be. */
function Waits({ memory, note, small }: { memory: Memory; note: Note; small?: boolean }) {
  return waiting(memory, note).map((name) => {
    const look = WAIT[name]
    return (
      look && (
        <span key={name} title={`${look.name}: ${look.says[0]?.toLowerCase()}${look.says.slice(1)}`} className="relative z-10 flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-faint">
          <look.icon aria-label={small ? look.name : undefined} className="size-3.5" strokeWidth={1.75} />
          {!small && <span className="max-sm:hidden">{look.name}</span>}
        </span>
      )
    )
  })
}

function InProject({ memory, note, className = "" }: { memory: Memory; note: Note; className?: string }) {
  const project = memory.notes.get(projectOf(note))
  if (!project) return null
  return (
    <span title={`In the project ${project.title}`} className={`flex min-w-0 items-center gap-1.5 text-xs text-muted ${className}`}>
      <Target className="size-3.5 shrink-0 text-faint" strokeWidth={1.75} />
      <span className="truncate">{project.title}</span>
    </span>
  )
}

/** How far a project is, as a short bar and its numbers. */
export function Progress({ done, all, className = "" }: { done: number; all: number; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-normal tabular-nums text-faint ${className}`}>
      <span className="h-1 w-14 overflow-hidden rounded-full bg-selected">
        <span className="block h-full rounded-full bg-success" style={{ width: `${all > 0 ? (done / all) * 100 : 0}%` }} />
      </span>
      {done} of {all} done
    </span>
  )
}

/** Dimmed, since nobody has to look at it. */
const isQuiet = (note: Note) => isMinor(note) || !isOpen(note)

/** The aircraft and the sim aren't systems of ours, so an item about one of them too is under the system. */
const outside = (part: string) => /^(aircraft|sim)(\/|$)/.test(part)
const homeOf = (note: Note) => (note.about.find((part) => !outside(part)) ?? note.about[0] ?? "").split("/").slice(0, 2).join("/")
const called = (memory: Memory, part: string) => text(memory.parts.get(part)?.header["name"]) || part
const aircraftOf = (memory: Memory, note: Note) => note.about.filter((part) => part.startsWith("aircraft/")).map((part) => called(memory, part))

/** Where an item is, short of what its group says already. */
function whereOf(memory: Memory, note: Note, by: Grouping): string[] {
  const home = called(memory, homeOf(note))
  return [...(by === "system" ? [] : [home]), ...aircraftOf(memory, note).filter((name) => name !== home)]
}

function group(memory: Memory, shown: Note[], by: Grouping, layout: Layout, only: Set<string>): Group[] {
  const cut = (keys: string[], of: (note: Note) => string, named: (key: string) => Omit<Group, "key" | "notes">) => keys.map((key) => ({ key, ...named(key), notes: shown.filter((note) => of(note) === key) }))
  const filled = (groups: Group[]) => groups.filter(({ notes }) => notes.length > 0)
  const looks = (from: Looks) => (key: string) => {
    const look = from[key]
    return { name: look?.name ?? key, says: look?.says, icon: look && <look.icon aria-hidden className={`size-4 shrink-0 ${look.color}`} strokeWidth={1.75} /> }
  }

  if (by === "status") {
    const named = (key: string) => ({ ...looks(STATUS)(key), none: STATUS[key]?.none })
    const of = (note: Note) => text(note.header["status"])
    if (layout === "list") return filled(cut(FIRST, of, named))
    // A board runs from what's undecided to what's finished, and an empty column says so too.
    const some = Object.keys(STATUS).filter((name) => only.has(name))
    return cut(some.length > 0 ? some : ["new", "later", "next", "now", "done"], of, named)
  }
  if (by === "type") return filled(cut(Object.keys(TYPE), (note) => text(note.header["type"]), looks(TYPE)))
  if (by === "waits") {
    // What's tested in one aircraft is together, since one flight can settle it all.
    const groups = filled(cut(Object.keys(WAIT), (note) => waits(memory, note)[0] ?? "", looks(WAIT)))
    const aircraft = (note: Note) => aircraftOf(memory, note)[0] ?? ""
    return groups.map((group) => (group.key === "testing" ? { ...group, notes: group.notes.toSorted((a, b) => aircraft(a).localeCompare(aircraft(b))) } : group))
  }
  if (by === "project") {
    const { looks: from, of } = inProjects(memory)
    const keys = [...projects(memory).map(({ name }) => name), "loose"]
    return filled(cut(keys, (note) => of(memory, note)[0] ?? "", looks(from))).map((group) => {
      const project = memory.notes.get(group.key)
      return project ? { ...group, name: project.title, project } : group
    })
  }
  const homes = [...new Set(shown.map(homeOf))].sort((a, b) => Number(outside(a)) - Number(outside(b)) || a.localeCompare(b))
  return cut(homes, homeOf, (part) => ({ over: part.includes("/") ? called(memory, part.split("/")[0] ?? "") : undefined, name: called(memory, part) }))
}
