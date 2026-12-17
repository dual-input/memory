// The page's frame: the parts on the left, the notes of the part or view picked, and the note itself
// beside them, so reading one never loses the place in the list. The address holds all three.

import { ArrowLeft, GitCommitHorizontal, ListTodo, Menu, Search, Sparkles, Target } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { items, projects } from "../../src/find.ts"
import { isOpen, Memory, newest, type Note, parse, text } from "../../src/notes.ts"
import { Items } from "./items.tsx"
import { Key } from "./kinds.tsx"
import { List } from "./list.tsx"
import { NotePane } from "./note.tsx"
import { Palette } from "./palette.tsx"
import { ProjectPage, Projects } from "./projects.tsx"
import { ThemeSwitch } from "./theme.tsx"

export interface Place {
  /** `latest`, `items`, `projects`, `changes`, a part as `part/sync/engine`, or a project as `project/its-file`. */
  view: string
  kind?: string
  /** How the items show, and what they're grouped by. */
  as?: "list" | "board"
  by?: string
  /** The statuses, types, and waits the items are narrowed to, with commas between. */
  only?: string
  /** Whether the items leave out the minor ones. */
  minor?: "hide" | "show"
  note?: string
}

function here(): Place {
  const query = new URLSearchParams(location.search)
  const as = query.get("as")
  const minor = query.get("minor")
  return {
    view: decodeURIComponent(location.pathname.slice(1)) || "latest",
    kind: query.get("kind") ?? undefined,
    as: as === "list" || as === "board" ? as : undefined,
    by: query.get("by") ?? undefined,
    only: query.get("only") ?? undefined,
    minor: minor === "hide" || minor === "show" ? minor : undefined,
    note: query.get("note") ?? undefined,
  }
}

function address({ view, ...rest }: Place): string {
  const query = new URLSearchParams()
  for (const name of ["kind", "as", "by", "only", "minor", "note"] as const) if (rest[name]) query.set(name, rest[name])
  return `/${view === "latest" ? "" : view}${query.size > 0 ? `?${query.toString().replaceAll("%2C", ",")}` : ""}`
}

function useMemory(): Memory | undefined {
  const [memory, setMemory] = useState<Memory>()
  useEffect(() => {
    const read = async () => {
      const files = (await (await fetch("/api/notes")).json()) as { file: string; source: string }[]
      setMemory(new Memory(files.map(({ file, source }) => parse(file, source))))
    }
    void read()
    import.meta.hot?.on("notes", read)
  }, [])
  return memory
}

export function App() {
  const memory = useMemory()
  const [place, setPlace] = useState(here)
  const [searching, setSearching] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const back = () => setPlace(here())
    addEventListener("popstate", back)
    return () => removeEventListener("popstate", back)
  }, [])

  const go = useCallback((to: Partial<Place>, replace = false) => {
    setPlace((from) => {
      const next = to.view && to.view !== from.view ? { ...to, view: to.view } : { ...from, ...to }
      if (address(next) !== address(from)) history[replace ? "replaceState" : "pushState"](null, "", address(next))
      return next
    })
    setMenu(false)
  }, [])

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).matches?.("input, textarea")
      if ((event.key === "k" && (event.ctrlKey || event.metaKey)) || (event.key === "/" && !typing)) {
        event.preventDefault()
        setSearching(true)
      }
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [])

  const part = place.view.startsWith("part/") ? memory?.parts.get(place.view.slice(5)) : undefined
  const project = place.view.startsWith("project/") ? memory?.notes.get(place.view.slice(8)) : undefined
  // These take the whole width.
  const wide = Boolean(project) || ["items", "projects"].includes(place.view)
  const shown = useMemo(() => (memory ? notesIn(memory, place.view) : []), [memory, place.view])
  const note = (place.note && (memory?.notes.get(place.note) ?? memory?.parts.get(place.note))) || part

  useEffect(() => {
    const at = note ?? project
    document.title = at ? (at.isPart ? text(at.header["name"]) : at.title.replaceAll("`", "")) : "Project memory"
  }, [note, project])

  if (!memory) return null
  const open = (to: Note) => go(to.isPart ? { view: `part/${to.name}`, kind: undefined, note: undefined } : to.kind === "project" ? { view: `project/${to.name}`, note: undefined } : { note: to.name })

  const onMenu = <IconButton label="Open the menu" className="lg:hidden" onClick={() => setMenu(true)} icon={Menu} />

  return (
    // On a wide monitor the three columns stay together in the middle, the sidebar's color running on to
    // the left edge and the note's to the right one, so the wheel scrolls the note from out there too.
    <div className={`flex h-full bg-panel ${wide ? "" : "lg:pl-[max(0px,calc((100vw-100rem)/2))]"}`}>
      {menu && <button type="button" aria-label="Close the menu" className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setMenu(false)} />}
      <nav
        aria-label="Parts and views"
        className={`${menu ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-30 flex w-64 shrink-0 flex-col border-r border-hairline bg-panel pt-3 transition-transform lg:static lg:w-60 lg:translate-x-0`}
      >
        <button type="button" onClick={() => setSearching(true)} className="mx-2.5 flex h-9 shrink-0 items-center gap-2 rounded-[10px] border border-border bg-raised px-2.5 text-[13px] text-muted hover:text-foreground">
          <Search className="size-4" strokeWidth={1.75} />
          <span className="flex-1 text-left">Search</span>
          <Key>/</Key>
        </button>
        <div className="mt-3 flex shrink-0 flex-col gap-px px-2.5 pb-3">
          <View icon={Sparkles} name="Latest" on={place.view === "latest"} onClick={() => go({ view: "latest" })} />
          <View icon={ListTodo} name="Items" count={items(memory, {}).length} on={place.view === "items"} onClick={() => go({ view: "items" })} />
          <View icon={Target} name="Projects" count={projects(memory).filter(isOpen).length} on={place.view === "projects" || Boolean(project)} onClick={() => go({ view: "projects" })} />
          <View icon={GitCommitHorizontal} name="Changes" on={place.view === "changes"} onClick={() => go({ view: "changes" })} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-hairline px-2.5 pb-8 pt-3">
          <Tree memory={memory} at={place.view} go={go} />
        </div>
        <div className="shrink-0 border-t border-hairline px-2.5 py-2.5">
          <ThemeSwitch />
        </div>
      </nav>

      {place.view === "items" ? (
        <Items
          memory={memory}
          place={place}
          go={go}
          open={open}
          heading={(count) => (
            <>
              {onMenu}
              <h1 className="text-[15px] font-semibold tracking-[-0.01em] lg:pl-1">Items</h1>
              <span className="mr-2 text-[13px] tabular-nums text-faint">{count}</span>
            </>
          )}
        />
      ) : place.view === "projects" ? (
        <Projects memory={memory} open={open} onMenu={onMenu} />
      ) : project ? (
        <ProjectPage key={project.file} memory={memory} project={project} place={place} go={go} open={open} onMenu={onMenu} />
      ) : (
        <>
          <List
            memory={memory}
            title={part ? text(part.header["name"]) : (NAMES[place.view] ?? "Latest")}
            notes={shown}
            place={place}
            part={part}
            selected={place.note}
            go={go}
            onMenu={onMenu}
            hidden={Boolean(place.note)}
          />

          <main className={`${place.note ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col bg-background`}>
            <div className="flex h-12 shrink-0 items-center px-2 md:hidden">
              <IconButton label="Back to the list" onClick={() => go({ note: undefined })} icon={ArrowLeft} />
            </div>
            {note ? <NotePane key={note.file} memory={memory} note={note} open={open} /> : <Nothing />}
          </main>
        </>
      )}
      {searching && <Palette memory={memory} open={open} close={() => setSearching(false)} />}
    </div>
  )
}

const NAMES: Record<string, string> = { latest: "Latest", changes: "Changes" }

function notesIn(memory: Memory, view: string): Note[] {
  if (view.startsWith("part/")) return memory.under(view.slice(5)).sort(newest)
  const all = [...memory.notes.values()].sort(newest)
  return view === "changes" ? all.filter((note) => note.kind === "change") : all
}

function Nothing() {
  return (
    <div className="my-auto flex max-w-[58rem] flex-col items-center gap-3 text-[13px] text-faint">
      <p>Pick a note to read it here.</p>
      <p className="flex items-center gap-1.5">
        <Key>↑</Key> <Key>↓</Key> move through the list, <Key>/</Key> searches
      </p>
    </div>
  )
}

export function IconButton({ icon: Icon, label, onClick, className = "" }: { icon: typeof Menu; label: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`grid size-9 place-items-center rounded-[10px] text-muted hover:bg-hover hover:text-foreground ${className}`}>
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </button>
  )
}

function View({ icon: Icon, name, count, on, onClick }: { icon: typeof Menu; name: string; count?: number; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={on ? "page" : undefined}
      className={`flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] ${on ? "bg-selected font-medium text-foreground" : "text-muted hover:bg-hover hover:text-foreground"}`}
    >
      <Icon className="size-4" strokeWidth={1.75} />
      <span className="flex-1 truncate text-left">{name}</span>
      {count !== undefined && <span className="text-xs tabular-nums text-faint">{count}</span>}
    </button>
  )
}

/** The parts, each open along the way to the one picked. */
function Tree({ memory, at, go, from }: { memory: Memory; at: string; go: (to: Partial<Place>) => void; from?: string }) {
  const here = useRef<HTMLButtonElement>(null)
  useEffect(() => void here.current?.scrollIntoView({ block: "nearest" }), [at])
  return (
    <ul className={from ? "ml-[17px] border-l border-hairline pl-1.5" : "flex flex-col gap-4"}>
      {memory.below(from).map((part) => {
        const on = at === `part/${part.name}`
        const open = !from || `${at}/`.startsWith(`part/${part.name}/`)
        const inside = memory.below(part.name).length > 0
        return (
          <li key={part.name}>
            <button
              ref={on ? here : undefined}
              type="button"
              onClick={() => go({ view: `part/${part.name}` })}
              aria-current={on ? "page" : undefined}
              title={part.title.replaceAll("`", "")}
              className={`flex h-[30px] w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] ${on ? "bg-selected font-medium text-foreground" : from ? "text-muted hover:bg-hover hover:text-foreground" : "font-medium text-foreground hover:bg-hover"}`}
            >
              <span className="flex-1 truncate">{text(part.header["name"])}</span>
              <span className="text-xs font-normal tabular-nums text-faint">{memory.under(part.name).length}</span>
            </button>
            {open && inside && <Tree memory={memory} at={at} go={go} from={part.name} />}
          </li>
        )
      })}
    </ul>
  )
}
