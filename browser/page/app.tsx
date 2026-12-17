// The page's frame: the sidebar, and the page the address names beside it. A note opens over its page,
// so reading one never loses the place it was found in.

import { ChevronRight, GitCommitHorizontal, LayoutGrid, ListTodo, Menu, Search, Target } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

import { items, projects } from "../../src/find.ts"
import { isOpen, Memory, type Note, parse, text } from "../../src/notes.ts"
import { Changes } from "./changes.tsx"
import { Items } from "./items.tsx"
import { Key, tops } from "./kinds.tsx"
import { Overview } from "./overview.tsx"
import { Palette } from "./palette.tsx"
import { ProjectPage, Projects } from "./projects.tsx"
import { SystemPage } from "./system.tsx"
import { ThemeSwitch } from "./theme.tsx"

export interface Place {
  /** `overview`, `items`, `projects`, `changes`, a part as `part/sync/engine`, or a project as `project/its-file`. */
  view: string
  /** The one kind of note a part's page shows. */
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
    view: decodeURIComponent(location.pathname.slice(1)) || "overview",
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
  return `/${view === "overview" ? "" : view}${query.size > 0 ? `?${query.toString().replaceAll("%2C", ",")}` : ""}`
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
  const note = place.note ? (memory?.notes.get(place.note) ?? memory?.parts.get(place.note)) : undefined

  useEffect(() => {
    const at = note ?? project ?? part
    document.title = at ? (at.isPart ? text(at.header["name"]) : at.title.replaceAll("`", "")) : "Project memory"
  }, [note, project, part])

  if (!memory) return null
  const open = (to: Note) => go(to.isPart ? { view: `part/${to.name}`, kind: undefined, note: undefined } : to.kind === "project" ? { view: `project/${to.name}`, note: undefined } : { note: to.name })

  const onMenu = <IconButton label="Open the menu" className="lg:hidden" onClick={() => setMenu(true)} icon={Menu} />

  return (
    <div className="flex h-full bg-panel">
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
          <View icon={LayoutGrid} name="Overview" on={place.view === "overview"} onClick={() => go({ view: "overview" })} />
          <View icon={ListTodo} name="Items" count={items(memory, {}).length} on={place.view === "items"} onClick={() => go({ view: "items" })} />
          <View icon={Target} name="Projects" count={projects(memory).filter(isOpen).length} on={place.view === "projects" || Boolean(project)} onClick={() => go({ view: "projects" })} />
          <View icon={GitCommitHorizontal} name="Changes" on={place.view === "changes"} onClick={() => go({ view: "changes" })} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-hairline px-2.5 pb-8 pt-3">
          <Tree memory={memory} parts={tops(memory, false)} at={place.view} go={go} />
          <div className="my-3 border-t border-hairline" />
          <Tree memory={memory} parts={tops(memory, true)} at={place.view} go={go} closed />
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
      ) : part ? (
        <SystemPage key={part.file} memory={memory} part={part} place={place} go={go} open={open} onMenu={onMenu} />
      ) : place.view === "changes" ? (
        <Changes memory={memory} place={place} go={go} open={open} onMenu={onMenu} />
      ) : (
        <Overview memory={memory} place={place} go={go} open={open} onMenu={onMenu} />
      )}
      {searching && <Palette memory={memory} open={open} close={() => setSearching(false)} />}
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
      {Boolean(count) && <span className="text-xs tabular-nums text-faint">{count}</span>}
    </button>
  )
}

/**
 * Parts, each with the ones inside it. `closed` ones open when they're picked. After that, another
 * click closes or opens them, as their arrow does at any time.
 */
function Tree({ memory, parts, at, go, closed, deep }: { memory: Memory; parts: Note[]; at: string; go: (to: Partial<Place>) => void; closed?: boolean; deep?: boolean }) {
  return (
    <ul className={deep ? "ml-[17px] border-l border-hairline pl-1.5" : `flex flex-col ${closed ? "gap-px" : "gap-4"}`}>
      {parts.map((part) => (
        <Branch key={part.name} memory={memory} part={part} at={at} go={go} closed={closed || deep} deep={deep} />
      ))}
    </ul>
  )
}

function Branch({ memory, part, at, go, closed, deep }: { memory: Memory; part: Note; at: string; go: (to: Partial<Place>) => void; closed?: boolean; deep?: boolean }) {
  const here = useRef<HTMLButtonElement>(null)
  const on = at === `part/${part.name}`
  const along = `${at}/`.startsWith(`part/${part.name}/`)
  const [opened, setOpened] = useState(!closed)
  const inside = memory.below(part.name)
  useEffect(() => {
    if (along) setOpened(true)
    if (on) void here.current?.scrollIntoView({ block: "nearest" })
  }, [along, on])
  return (
    <li>
      <div className={`flex h-[30px] items-center rounded-lg text-[13px] ${on ? "bg-selected font-medium text-foreground" : deep ? "text-muted hover:bg-hover hover:text-foreground" : "font-medium text-foreground hover:bg-hover"}`}>
        <button ref={here} type="button" onClick={() => (on && inside.length > 0 ? setOpened(!opened) : go({ view: `part/${part.name}` }))} aria-current={on ? "page" : undefined} title={part.title.replaceAll("`", "")} className="flex h-full min-w-0 flex-1 items-center rounded-lg px-2.5 text-left">
          <span className="truncate">{text(part.header["name"])}</span>
        </button>
        {inside.length > 0 && (
          <button type="button" aria-label={`${opened ? "Close" : "Open"} ${text(part.header["name"])}`} aria-expanded={opened} onClick={() => setOpened(!opened)} className="grid size-7 shrink-0 place-items-center rounded-lg text-faint hover:text-foreground">
            <ChevronRight className={`size-3.5 transition-transform ${opened ? "rotate-90" : ""}`} strokeWidth={2} />
          </button>
        )}
      </div>
      {opened && inside.length > 0 && <Tree memory={memory} parts={inside} at={at} go={go} deep />}
    </li>
  )
}
