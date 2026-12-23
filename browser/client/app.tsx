// The page's frame: the sidebar, and the page the address names beside it. A note opens over its page,
// so reading one never loses the place it was found in.

import { ArrowUpRight, Blocks, BookOpen, BookText, Brain, ChevronRight, GitCommitHorizontal, History, Layers, LayoutGrid, ListTodo, type LucideIcon, Plane, Search, Target } from "lucide-react"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"

import { type Group, GROUPS, items, projects, tops } from "../../src/find.ts"
import { isOpen, type Memory, type Note, text } from "../../src/notes.ts"
import { Activity } from "./pages/activity.tsx"
import { Changes } from "./pages/changes.tsx"
import { Items } from "./pages/items.tsx"
import { Key } from "./kit/kinds.tsx"
import { Count, FAINT_PICKED, Glide, Room } from "./kit/kit.tsx"
import { releases, useMemory, Written } from "./live.tsx"
import { Overview } from "./pages/overview.tsx"
import { Palette } from "./palette.tsx"
import { ProjectPage, Projects } from "./pages/projects.tsx"
import { SystemPage } from "./pages/system.tsx"
import { ReleasePage } from "./pages/release.tsx"
import { ThemeSwitch } from "./theme.tsx"

export interface Place {
  /** `overview`, `activity`, `items`, `projects`, `changes`, a part as `part/sync/engine`, or a project as `project/its-file`. */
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
  /** Whether they leave out the finished ones. */
  done?: "hide" | "show"
  note?: string
  /** The release the Changes page opens at, such as `0.2.0`, so a link can point at what went out in one. */
  release?: string
}

function here(): Place {
  const query = new URLSearchParams(location.search)
  const as = query.get("as")
  const minor = query.get("minor")
  const done = query.get("done")
  return {
    view: decodeURIComponent(location.pathname.slice(1)) || "overview",
    kind: query.get("kind") ?? undefined,
    as: as === "list" || as === "board" ? as : undefined,
    by: query.get("by") ?? undefined,
    only: query.get("only") ?? undefined,
    minor: minor === "hide" || minor === "show" ? minor : undefined,
    done: done === "hide" || done === "show" ? done : undefined,
    note: query.get("note") ?? undefined,
    release: query.get("release") ?? undefined,
  }
}

export function address({ view, ...rest }: Place): string {
  const query = new URLSearchParams()
  for (const name of ["kind", "as", "by", "only", "minor", "done", "note", "release"] as const) if (rest[name]) query.set(name, rest[name])
  return `/${view === "overview" ? "" : view}${query.size > 0 ? `?${query.toString().replaceAll("%2C", ",")}` : ""}`
}

const NAME = "Dual Input Memory"

export function App() {
  const { memory, written, problem } = useMemory()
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
  // A release's own page reads as release notes, for a link from GitHub, so it has nothing beside it.
  const release = place.view.startsWith("releases/") ? place.view.slice(9) : undefined
  const note = place.note ? (memory?.notes.get(place.note) ?? memory?.parts.get(place.note)) : undefined

  useEffect(() => {
    const at = note ?? project ?? part
    const name = at ? (at.isPart ? text(at.header["name"]) : at.title.replaceAll("`", "")) : release ? releaseName(release) : VIEWS.find(({ view }) => view === place.view && view !== "overview")?.name
    document.title = name ? `${name} | ${NAME}` : NAME
  }, [memory, note, project, part, place.view, release])

  if (!memory) return problem ? <p role="alert" className="grid h-full place-items-center px-6 text-center text-[13.5px] text-muted">{problem}</p> : null
  const open = (to: Note) => go(to.isPart ? { view: `part/${to.name}`, kind: undefined, note: undefined } : to.kind === "project" ? { view: `project/${to.name}`, note: undefined } : { note: to.name })

  const counts: Record<string, number> = { items: items(memory, {}).length, projects: projects(memory).filter(isOpen).length }
  const at = project ? "projects" : place.view

  return (
    <Written value={written}>
      <div className="flex h-full max-lg:flex-col-reverse">
        <nav aria-label="Pages" className={`${release ? "!hidden" : ""} flex h-[calc(3.5rem+env(safe-area-inset-bottom))] shrink-0 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden`}>
          {VIEWS.map(({ view, name, icon }) => (
            <TabIcon key={view} icon={icon} name={name} on={!menu && at === view} onClick={() => go({ view, note: undefined })} />
          ))}
          <TabIcon icon={BookOpen} name="Search and parts" on={menu || at.startsWith("part/")} onClick={() => setMenu(!menu)} />
        </nav>
        <button type="button" aria-label="Close the menu" tabIndex={-1} className={`fixed inset-0 z-20 bg-black/50 transition-opacity duration-200 lg:hidden ${menu ? "" : "pointer-events-none opacity-0"}`} onClick={() => setMenu(false)} />
        <nav
          aria-label="Parts and views"
          className={`${release ? "!hidden" : ""} ${menu ? "translate-x-0" : "max-lg:invisible max-lg:-translate-x-full"} fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col border-r border-hairline bg-background transition-[translate,visibility] duration-200 ease-out lg:static lg:w-60`}
        >
          <button type="button" onClick={() => go({ view: "overview", note: undefined })} className="mx-2.5 mb-2 mt-3 flex h-9 shrink-0 items-center gap-2.5 rounded-2xl px-2 text-left text-sm font-semibold">
            <Brain className="size-[21px] text-primary" strokeWidth={2.1} />
            {NAME}
          </button>
          <button type="button" onClick={() => setSearching(true)} className="mx-2.5 flex h-9 shrink-0 items-center gap-2 rounded-3xl border border-border bg-hover px-2.5 text-[13px] text-muted hover:text-foreground">
            <Search className="size-4" strokeWidth={1.75} />
            <span className="flex-1 text-left">Search</span>
            <Key>/</Key>
          </button>
          {/* One list, so nothing cuts off the mark on its way from a page to a system. */}
          <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-2.5 pb-8">
            <div className="flex flex-col gap-px">
              {VIEWS.map(({ view, name, icon: Icon }) => (
                <button key={view} type="button" onClick={() => go({ view })} aria-current={at === view ? "page" : undefined} className={`relative flex h-8 items-center gap-2.5 rounded-2xl px-2.5 text-[13px] font-medium transition-[color] duration-150 ${at === view ? `text-primary ${FAINT_PICKED}` : "text-muted hover:bg-hover hover:text-foreground"}`}>
                  {at === view && <Here />}
                  <Icon className="size-4" strokeWidth={1.75} />
                  <span className="flex-1 truncate text-left">{name}</span>
                  {Boolean(counts[view]) && <Count value={counts[view] ?? 0} className="text-xs" />}
                </button>
              ))}
            </div>
            <div className="-mx-2.5 my-3 border-t border-hairline" />
            {GROUPS.map(({ group, name }) => ({ group, name, parts: tops(memory, group) }))
              .filter(({ parts }) => parts.length > 0)
              .map(({ group, name, parts }, i) => {
                const Icon = GROUP_ICON[group]
                return (
                  <div key={group}>
                    <h2 className={`flex items-center gap-2 px-2.5 pb-1.5 text-xs text-faint ${i === 0 ? "pt-1" : "pt-6"}`}>
                      <Icon className="size-3.5" strokeWidth={1.75} />
                      {name}
                    </h2>
                    {/* Every part starts closed, since there are many, and opens on the way to the page that's open. */}
                    <Tree memory={memory} parts={parts} overview={group === "architecture" ? memory.parts.get("architecture") : undefined} at={place.view} go={go} closed />
                  </div>
                )
              })}
          </div>
          {/* What's beyond the memory stays at the bottom, and opens in a tab of its own, so the page you're on stays. */}
          <div className="flex shrink-0 flex-col gap-px px-2.5 pb-2 pt-1">
            {OUTSIDE.map(({ href, name, says, icon: Icon }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer" title={says} className="group flex h-8 items-center gap-2.5 rounded-2xl px-2.5 text-[13px] font-medium text-muted hover:bg-hover hover:text-foreground">
                <Icon className="size-4" strokeWidth={1.75} />
                <span className="flex-1 truncate">{name}</span>
                <ArrowUpRight className="size-3.5 text-faint group-hover:text-muted" strokeWidth={1.75} />
              </a>
            ))}
          </div>
          <div className="flex shrink-0 items-center px-2.5 pb-2.5">
            <ThemeSwitch />
          </div>
        </nav>

        {/* A page is a new one at each address, so what it holds arrives. */}
        <main key={place.view} className="flex min-h-0 min-w-0 flex-1">
          {place.view === "items" ? (
            <Items memory={memory} place={place} go={go} open={open} heading={(count) => <PageName name="Items" count={count} />} />
          ) : place.view === "projects" ? (
            <Projects memory={memory} open={open} />
          ) : project ? (
            <ProjectPage memory={memory} project={project} place={place} go={go} open={open} />
          ) : part ? (
            <SystemPage memory={memory} part={part} place={place} go={go} open={open} />
          ) : place.view === "activity" ? (
            <Activity memory={memory} place={place} go={go} open={open} />
          ) : place.view === "changes" ? (
            <Changes memory={memory} place={place} go={go} open={open} />
          ) : release ? (
            <ReleasePage memory={memory} version={release} place={place} go={go} open={open} />
          ) : place.view === "overview" ? (
            <Overview memory={memory} place={place} go={go} open={open} />
          ) : (
            <p className="m-auto text-[13.5px] text-muted">There's no page at this address.</p>
          )}
        </main>
        {searching && <Palette memory={memory} open={open} close={() => setSearching(false)} />}
      </div>
    </Written>
  )
}

/** What a tab with a release's page is called. An address can name one that was never made. */
const releaseName = (version: string) => (version === "upcoming" ? "The upcoming release" : releases.all.some((one) => one.version === version) ? `Dual Input ${version}` : "Release")

const GROUP_ICON: Record<Group, LucideIcon> = { ours: Blocks, architecture: Layers, outside: Plane }

const VIEWS: { view: string; name: string; icon: LucideIcon }[] = [
  // What changed in the memory itself, where Changes is what changed in Dual Input. It's first, and the site still opens on the overview.
  { view: "activity", name: "Activity", icon: History },
  { view: "overview", name: "Overview", icon: LayoutGrid },
  { view: "items", name: "Items", icon: ListTodo },
  { view: "projects", name: "Projects", icon: Target },
  { view: "changes", name: "Changes", icon: GitCommitHorizontal },
]

/** What's beyond the memory, at the bottom of the sidebar. */
const OUTSIDE: { href: string; name: string; says: string; icon: (props: { className: string; strokeWidth: number }) => ReactNode }[] = [
  { href: "https://docs.dualinput.app", name: "Docs", says: "Opens docs.dualinput.app in a new tab", icon: BookText },
  { href: "https://github.com/dual-input", name: "GitHub", says: "Opens Dual Input on GitHub in a new tab", icon: GitHubMark },
]

/** GitHub's mark, from its Octicons, since Lucide draws no brands. */
function GitHubMark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  )
}

/** A page's name, and how many it lists, unless what it lists can't be counted as one thing. */
export function PageName({ name, count }: { name: string; count?: number }) {
  return (
    <>
      <h1 className="pl-1 text-xl font-semibold tracking-[-0.015em]">{name}</h1>
      {count !== undefined && <Count value={count} className="mr-2 pt-1 text-[13px]" />}
    </>
  )
}

/** Where you are in the sidebar, which slides from one entry to the next, over the hover of the one clicked. */
function Here() {
  return <Glide name="sidebar" className="rounded-2xl bg-primary/10" />
}

/** A page on a phone, as Dual Input's app in the sim has its own: an icon, under a line while it shows. */
function TabIcon({ icon: Icon, name, on, onClick }: { icon: LucideIcon; name: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={name} aria-current={on ? "page" : undefined} onClick={onClick} className={`relative grid flex-1 place-items-center ${on ? "text-primary" : "text-muted"}`}>
      {on && (
        <span className="absolute inset-x-4 -top-px h-0.5">
          <Glide name="tabs" className="rounded-full bg-primary" />
        </span>
      )}
      <Icon className="size-5" strokeWidth={1.75} />
    </button>
  )
}

/**
 * Parts, each with the ones inside it. `closed` ones open when they're picked. After that, another
 * click closes or opens them, as their arrow does at any time.
 */
function Tree({ memory, parts, overview, at, go, closed, deep }: { memory: Memory; parts: Note[]; overview?: Note; at: string; go: (to: Partial<Place>) => void; closed?: boolean; deep?: boolean }) {
  return (
    <ul className={deep ? "ml-[17px] border-l border-hairline pl-1.5" : "flex flex-col gap-px"}>
      {/* A group's own overview, which says how its parts fit together, comes before them, alone. */}
      {overview && <Branch memory={memory} part={overview} name="Overview" alone at={at} go={go} />}
      {parts.map((part) => (
        <Branch key={part.name} memory={memory} part={part} at={at} go={go} closed={closed || deep} deep={deep} />
      ))}
    </ul>
  )
}

function Branch({ memory, part, name, alone, at, go, closed, deep }: { memory: Memory; part: Note; name?: string; alone?: boolean; at: string; go: (to: Partial<Place>) => void; closed?: boolean; deep?: boolean }) {
  const here = useRef<HTMLButtonElement>(null)
  const on = at === `part/${part.name}`
  const along = `${at}/`.startsWith(`part/${part.name}/`)
  const [opened, setOpened] = useState(!closed)
  const inside = alone ? [] : memory.below(part.name)
  useEffect(() => {
    if (along) setOpened(true)
    if (on) void here.current?.scrollIntoView({ block: "nearest" })
  }, [along, on])
  return (
    <li>
      <div className={`relative flex h-[30px] items-center rounded-2xl text-[13px] transition-[color] duration-150 ${on ? "font-medium text-primary" : deep ? "text-muted hover:bg-hover hover:text-foreground" : "font-medium text-muted hover:bg-hover hover:text-foreground"}`}>
        {on && <Here />}
        <button ref={here} type="button" onClick={() => (on && inside.length > 0 ? setOpened(!opened) : go({ view: `part/${part.name}` }))} aria-current={on ? "page" : undefined} title={part.title.replaceAll("`", "")} className="relative flex h-full min-w-0 flex-1 items-center rounded-2xl px-2.5 text-left">
          <span className="truncate">{name ?? text(part.header["name"])}</span>
        </button>
        {inside.length > 0 && (
          <button type="button" aria-label={`${opened ? "Close" : "Open"} ${text(part.header["name"])}`} aria-expanded={opened} onClick={() => setOpened(!opened)} className="relative grid size-7 shrink-0 place-items-center rounded-2xl text-faint hover:text-foreground">
            <ChevronRight className={`size-3.5 transition-transform duration-150 ${opened ? "rotate-90" : ""}`} strokeWidth={2} />
          </button>
        )}
      </div>
      {inside.length > 0 && (
        <Room open={opened}>
          <Tree memory={memory} parts={inside} at={at} go={go} deep />
        </Room>
      )}
    </li>
  )
}
