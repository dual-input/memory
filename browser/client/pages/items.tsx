// Everything open, as a list or as a board, with what to show and how to group it picked at the top.
// A project's page shows its own items the same way.

import { CircleSlash2, Eye, EyeOff, Kanban, Layers2, ListFilter, Rows3, Target, X } from "lucide-react"
import { type ReactNode, useMemo } from "react"

import { byStatus, FIRST, isOutside, progress, projects, rank, waiting } from "../../../src/find.ts"
import { isMinor, isOpen, type Memory, type Note, text } from "../../../src/notes.ts"
import type { Place } from "../app.tsx"
import { CopyIcon } from "../note/copy.tsx"
import { SelectBox, SelectedBar, SelectingKeys, useSelection } from "../kit/selecting.tsx"
import { KindIcon, STATUS, Title, TYPE, TypeIcon, WAIT } from "../kit/kinds.tsx"
import { arriving, CARD, Columns, Count, OUTLINE, SECONDARY, Switch } from "../kit/kit.tsx"
import { JustWritten } from "../live.tsx"
import { Menu, Option } from "../kit/menu.tsx"
import { Opened, opens, useArrows } from "../kit/rows.tsx"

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
  useArrows()
  // These stay as they were last picked on this device, each on its own.
  const layout: Layout = place.as ?? (localStorage.getItem("items") === "board" ? "board" : "list")
  const apart = !within && projects(memory).length > 0
  const groupings = GROUPINGS.filter(([name]) => name !== "project" || apart)
  const by: Grouping = groupings.find(([name]) => name === (place.by ?? localStorage.getItem("items-by")))?.[0] ?? "status"
  const filters = useMemo(() => (apart ? [...FILTERS, inProjects(memory)] : FILTERS), [memory, apart])
  const hiding = (place.minor ?? localStorage.getItem("items-minor")) === "hide"
  const only = useMemo(() => new Set(place.only?.split(",").filter(Boolean)), [place.only])
  // What's finished waits behind its button, except on a project's page, where it's how far the project is.
  const resting = !within && (place.done ?? localStorage.getItem("items-done")) !== "show" && !only.has("done")

  const all = useMemo(() => [...memory.notes.values()].filter((note) => note.kind === "item" && (!within || projectOf(note) === within.name)).sort(byStatus), [memory, within])
  const matching = useMemo(() => {
    const picked = filters.map(({ looks, of }) => ({ names: Object.keys(looks).filter((name) => only.has(name)), out: Object.keys(looks).filter((name) => only.has(`-${name}`)), of }))
    const anyStatus = (picked[0]?.names.length ?? 0) > 0
    return all.filter((note) => (anyStatus || isOpen(note) || ((within || by === "status") && note.header["status"] === "done")) && picked.every(({ names, out, of }) => (names.length === 0 || of(memory, note).some((name) => names.includes(name))) && !of(memory, note).some((name) => out.includes(name))))
  }, [all, only, by, memory, filters, within])
  const sized = useMemo(() => (hiding ? matching.filter((item) => !isMinor(item)) : matching), [matching, hiding])
  const shown = useMemo(() => (resting ? sized.filter((item) => item.header["status"] !== "done") : sized), [sized, resting])
  const minors = matching.filter((item) => isMinor(item) && isOpen(item)).length
  const dones = sized.filter((item) => item.header["status"] === "done").length
  const groups = useMemo(() => group(memory, shown, by, layout, only, resting), [memory, shown, by, layout, only, resting])
  const rows = useMemo(() => groups.flatMap(({ notes }) => notes), [groups])
  const selecting = useSelection(rows)

  /** Picking an option shows only its items, picking it again hides them, and a third time takes it off. */
  const toggle = (name: string) => {
    const next = new Set(only)
    if (next.delete(name)) next.add(`-${name}`)
    else if (!next.delete(`-${name}`)) next.add(name)
    go({ only: [...next].join(",") || undefined }, true)
  }
  /** Takes a filter off, whichever way it's on. */
  const drop = (name: string) => {
    const next = new Set(only)
    next.delete(name)
    next.delete(`-${name}`)
    go({ only: [...next].join(",") || undefined }, true)
  }
  const keep = (key: string, to: Partial<Place>, value: string) => {
    localStorage.setItem(key, value)
    go(to, true)
  }
  const found = { memory, by, groups, apart, open, onPick: (to: Note) => go({ note: to.name }) }
  return (
    <SelectingKeys selecting={selecting} rows={rows}>
      <section aria-label="Items" className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 px-3 py-2 lg:px-4">
          {heading(shown.filter((item) => only.size > 0 || isOpen(item)).length)}
          <Menu icon={ListFilter} label={<span className="max-sm:hidden">Filter</span>} on={only.size > 0}>
            {() => [
              ...filters.map(({ title, looks, of }) => (
                <div key={title} className="pb-1.5 last:pb-0">
                  <p className="px-2 pb-1 pt-1.5 text-xs text-faint">{title}</p>
                  {Object.entries(looks).map(([name, look]) => (
                    <Option
                      key={name}
                      many
                      icon={look.icon}
                      color={look.color}
                      name={look.name}
                      says={look.says}
                      count={all.filter((item) => (title === "Status" || isOpen(item)) && of(memory, item).includes(name)).length}
                      on={only.has(name)}
                      hidden={only.has(`-${name}`)}
                      onClick={() => toggle(name)}
                    />
                  ))}
                </div>
              )),
              <p key="how" className="border-t border-hairline px-2 pb-1 pt-2.5 text-xs leading-relaxed text-faint">Click once to show only those, twice to hide them.</p>,
            ]}
          </Menu>
          {minors > 0 && <Shows on={!hiding} words={`${minors} minor`} says="the items no pilot would miss" onChange={(to) => keep("items-minor", { minor: to }, to)} />}
          {!within && dones > 0 && !only.has("done") && <Shows on={!resting} words={`${dones} done`} says="what's finished" onChange={(to) => keep("items-done", { done: to }, to)} />}
          {filters.flatMap(({ looks }) => Object.entries(looks)).map(
            ([name, look]) =>
              (only.has(name) || only.has(`-${name}`)) && (
                <button key={name} type="button" onClick={() => drop(name)} title="Remove this filter" className={`zoom-in ${SECONDARY} pr-2`}>
                  {only.has(name) ? <look.icon className={`size-4 ${look.color}`} strokeWidth={1.75} /> : <EyeOff className="size-4 text-faint" strokeWidth={1.75} />}
                  <span className={only.has(name) ? "" : "text-muted line-through"}>{look.name}</span>
                  <X className="size-3.5 text-faint" strokeWidth={2} />
                </button>
              ),
          )}
          {/* Together, so a phone, which has no room for them beside the rest, has both on its second line. */}
          <div className="ml-auto flex items-center gap-2">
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
                  <Option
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
            <Switch
              label="Layout"
              tight
              value={layout}
              onChange={(to) => keep("items", { as: to }, to)}
              options={[
                { name: "list", says: "List", words: <Rows3 className="size-4" strokeWidth={1.75} /> },
                { name: "board", says: "Board", words: <Kanban className="size-4" strokeWidth={1.75} /> },
              ]}
            />
          </div>
        </header>
        {rows.length === 0 ? (
          <p className="m-auto text-[13px] text-faint">{only.size > 0 ? "Nothing here matches. Take a filter off to see more." : "Nothing to show."}</p>
        ) : layout === "board" ? (
          <Board {...found} />
        ) : (
          <Rows {...found} />
        )}
        <Opened memory={memory} place={place} rows={rows} go={go} open={open} />
        <SelectedBar shown={rows} />
      </section>
    </SelectingKeys>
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
    <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 lg:px-4">
      <Columns
        least={600}
        areas={groups.map((group) => ({
          key: group.key,
          size: group.notes.length,
          area: (at) => (
            <section style={arriving(at)} className={`rise ${CARD}`}>
              {/* Its name stays at the top while its items scroll, and draws the card's top edge itself, corners and all, so a card scrolled into stays a card rather than a cut. Behind its corners is the page. */}
              <div className="sticky top-0 z-20 -mx-px -mt-px bg-background">
                <h2 title={group.says} className="flex h-[45px] items-center gap-2.5 rounded-t-[10.4px] border border-border border-b-hairline bg-surface px-4 text-[13px] font-medium">
                  <GroupName memory={shared.memory} group={group} open={shared.open} />
                </h2>
              </div>
              <ul className="p-1.5">
                {group.notes.map((note) => (
                  <Row key={note.file} note={note} {...shared} />
                ))}
              </ul>
            </section>
          ),
        }))}
      />
    </div>
  )
}

function Row({ memory, by, apart, note, onPick }: Omit<Shown, "groups"> & { note: Note }) {
  const where = whereOf(memory, note, by)
  return (
    // A title keeps to one line while the row has room for it, and what's beside it gives way first. A title that
    // still needs two has its icons, what's beside it, and its copy button on its first line.
    <li onClick={opens(() => onPick(note))} className="row group relative flex cursor-pointer min-h-8 items-start gap-2.5 rounded-2xl px-2.5 py-1.5 hover:bg-hover">
      <JustWritten note={note} />
      <span className="mt-0.5 flex shrink-0 items-center gap-2.5">
        <Icons note={note} by={by} />
      </span>
      <span className="fades flex min-w-0 flex-1 items-start gap-2.5">
        <button
          type="button"
          data-item={note.name}
          className={`max-w-full shrink-0 text-left text-[13.5px] max-sm:shrink leading-[1.45] after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary ${isQuiet(note) ? "text-muted" : ""}`}
        >
          <Title>{note.title}</Title>
        </button>
        {apart && by !== "project" && <InProject memory={memory} note={note} className="mt-0.5 shrink-[99] max-sm:hidden" />}
        <span className="mt-0.5 shrink-[99] truncate text-xs text-faint max-sm:hidden">{where.join(" · ")}</span>
        {by !== "waits" && waiting(memory, note).length > 0 && (
          <span className="ml-auto mt-0.5 flex gap-2.5">
            <Waits memory={memory} note={note} />
          </span>
        )}
      </span>
      {/* As far from the row's end as from its top, and from its bottom in a row of one line. */}
      <CopyIcon note={note} className="absolute right-0.5 top-0.5 z-10 hidden [@media(hover:hover)]:block" />
    </li>
  )
}

/** Shows or hides some of the items, and says how many they are. It's filled while they show. */
function Shows({ on, words, says, onChange }: { on: boolean; words: string; says: string; onChange: (to: "show" | "hide") => void }) {
  const Icon = on ? Eye : EyeOff
  return (
    <button type="button" aria-pressed={on} title={`${on ? "Hide" : "Show"} ${says}`} onClick={() => onChange(on ? "hide" : "show")} className={on ? SECONDARY : OUTLINE}>
      <Icon className="size-4 max-sm:hidden" strokeWidth={1.75} />
      {words}
    </button>
  )
}

/** A column a group, each one card wide, so going through it is only ever scrolling down. The board scrolls sideways to the columns that don't fit. */
function Board({ groups, ...shared }: Shown) {
  return (
    <div className="flex min-h-0 flex-1 snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-3 sm:snap-none lg:gap-3 lg:px-4 lg:pb-4">
      {groups.map((group, i) => (
        <section
          key={group.key}
          aria-label={group.name}
          style={arriving(i)}
          className={`rise flex min-h-0 snap-center flex-col rounded-4xl border border-hairline bg-panel w-[86vw] shrink-0 ${group.notes.length > 0 ? "sm:w-96" : "sm:w-44"}`}
        >
          <h2 title={group.says} className="flex h-11 shrink-0 items-center gap-2 px-3.5 text-[13px] font-medium">
            <GroupName memory={shared.memory} group={group} open={shared.open} />
          </h2>
          {group.notes.length === 0 && <p className="px-3.5 text-[13px] text-faint">{group.none}</p>}
          <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-2 overflow-y-auto px-2 pb-2">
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
    <li onClick={opens(() => onPick(note))} className={`group relative flex cursor-pointer flex-col gap-2 px-3 pb-2.5 pt-2.5 hover:border-faint ${CARD}`}>
      <JustWritten note={note} className="rounded-4xl" />
      <button
        type="button"
        data-item={note.name}
        className={`text-pretty text-left text-[13.5px] leading-[1.45] after:absolute after:inset-0 after:rounded-4xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary ${isQuiet(note) ? "text-muted" : ""}`}
      >
        <Title>{note.title}</Title>
      </button>
      {apart && by !== "project" && <InProject memory={memory} note={note} />}
      <span className="flex h-5 items-center gap-2 text-xs text-faint">
        <Icons note={note} by={by} />
        <span className="min-w-0 flex-1 truncate">{whereOf(memory, note, by).join(" · ")}</span>
        {by !== "waits" && <Waits memory={memory} note={note} small />}
      </span>
      <CopyIcon note={note} className="absolute right-1 top-1 z-10 hidden bg-surface [@media(hover:hover)]:block" />
    </li>
  )
}

/** An item's status and type, short of what its group says already. The first turns into its box for selecting it. */
function Icons({ note, by }: { note: Note; by: Grouping }) {
  const type = <TypeIcon note={note} className={isQuiet(note) ? "opacity-60" : ""} />
  return by === "status" ? (
    <SelectBox note={note}>{type}</SelectBox>
  ) : (
    <>
      <SelectBox note={note}>
        <KindIcon note={note} />
      </SelectBox>
      {by !== "type" && type}
    </>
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
      <Count value={group.notes.length} />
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
      <span className="h-1 w-14 overflow-hidden rounded-full bg-secondary">
        <span className="grow block h-full rounded-full bg-success" style={{ width: `${all > 0 ? (done / all) * 100 : 0}%` }} />
      </span>
      {done} of {all} done
    </span>
  )
}

/** Dimmed, since nobody has to look at it. */
const isQuiet = (note: Note) => isMinor(note) || !isOpen(note)

/** The aircraft and the sim aren't systems of ours, so an item about one of them too is under the system. */
const homeOf = (note: Note) => (note.about.find((part) => !isOutside(part)) ?? note.about[0] ?? "").split("/").slice(0, 2).join("/")
const called = (memory: Memory, part: string) => text(memory.parts.get(part)?.header["name"]) || part
const aircraftOf = (memory: Memory, note: Note) => note.about.filter((part) => part.startsWith("aircraft/")).map((part) => called(memory, part))

/** Where an item is, short of what its group says already. */
function whereOf(memory: Memory, note: Note, by: Grouping): string[] {
  const home = called(memory, homeOf(note))
  return [...(by === "system" ? [] : [home]), ...aircraftOf(memory, note).filter((name) => name !== home)]
}

function group(memory: Memory, shown: Note[], by: Grouping, layout: Layout, only: Set<string>, resting: boolean): Group[] {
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
    return cut(some.length > 0 ? some : ["new", "later", "next", "now", ...(resting ? [] : ["done"])], of, named)
  }
  if (by === "type") return filled(cut(Object.keys(TYPE), (note) => text(note.header["type"]), looks(TYPE)))
  if (by === "waits") {
    // What's tested in one aircraft is together, since one flight can settle it all.
    const groups = filled(cut(Object.keys(WAIT), (note) => waits(memory, note)[0] ?? "", looks(WAIT)))
    const aircraft = (note: Note) => aircraftOf(memory, note)[0] ?? ""
    return groups.map((group) => (group.key === "sim" ? { ...group, notes: group.notes.toSorted((a, b) => aircraft(a).localeCompare(aircraft(b))) } : group))
  }
  if (by === "project") {
    const { looks: from, of } = inProjects(memory)
    const keys = [...projects(memory).map(({ name }) => name), "loose"]
    return filled(cut(keys, (note) => of(memory, note)[0] ?? "", looks(from))).map((group) => {
      const project = memory.notes.get(group.key)
      return project ? { ...group, name: project.title, project } : group
    })
  }
  const homes = [...new Set(shown.map(homeOf))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  return cut(homes, homeOf, (part) => ({ over: part.includes("/") ? called(memory, part.split("/")[0] ?? "") : undefined, name: called(memory, part) }))
}
