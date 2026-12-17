// What each kind of note looks like: one icon each, and for an item, the circle of its status.

import {
  BookOpen, Bug, Circle, CircleCheck, CircleDashed, CircleDot, CirclePlay, CircleX, FlaskConical, GitCommitHorizontal, type LucideIcon, MessageCircleQuestionMark, Microscope, Plane, Puzzle, Signpost, SquarePlus,
  Target, Workflow, Wrench,
} from "lucide-react"

import { isWork, type Memory, type Note, text } from "../../../src/notes.ts"

export const ORDER = ["how it works", "decision", "finding", "project", "item", "change"] as const

export const MANY: Record<string, string> = { overview: "Parts", "how it works": "How it works", decision: "Decisions", finding: "Findings", project: "Projects", item: "Items", change: "Changes" }
export const ONE: Record<string, string> = { overview: "Part", "how it works": "How it works", decision: "Decision", finding: "Finding", project: "Project", item: "Item", change: "Change" }

export const ICON: Record<string, LucideIcon> = { overview: BookOpen, "how it works": Workflow, decision: Signpost, finding: Microscope, project: Target, item: CircleDashed, change: GitCommitHorizontal }

interface Look {
  icon: LucideIcon
  color: string
  name: string
  /** What the name means, for someone who meets it for the first time. */
  says: string
}

export const STATUS: Record<string, Look & { none: string }> = {
  new: { icon: CircleDashed, color: "text-warning", name: "New", says: "Not decided yet", none: "Nothing to decide on" },
  later: { icon: Circle, color: "text-faint", name: "Later", says: "Known, and can wait", none: "Nothing put off" },
  next: { icon: CircleDot, color: "text-info", name: "Next", says: "Picked to do next", none: "Nothing picked yet" },
  now: { icon: CirclePlay, color: "text-primary", name: "Now", says: "Being worked on", none: "Nothing being worked on" },
  done: { icon: CircleCheck, color: "text-success", name: "Done", says: "Its work has landed", none: "Nothing finished yet" },
  dropped: { icon: CircleX, color: "text-faint", name: "Dropped", says: "Decided against", none: "Nothing dropped" },
}

export const TYPE: Record<string, Look> = {
  bug: { icon: Bug, color: "text-trouble", name: "Bug", says: "Something that goes wrong" },
  feature: { icon: SquarePlus, color: "text-primary", name: "Feature", says: "Something new" },
  question: { icon: MessageCircleQuestionMark, color: "text-faint", name: "Question", says: "Something to decide or find out" },
  test: { icon: FlaskConical, color: "text-faint", name: "Test", says: "Something we believe and haven't tested" },
  upkeep: { icon: Wrench, color: "text-faint", name: "Upkeep", says: "Work nobody outside would notice" },
}

export const WAIT: Record<string, Look> = {
  nothing: { icon: CirclePlay, color: "text-faint", name: "Can start", says: "Waits for nothing" },
  sim: { icon: Plane, color: "text-faint", name: "Needs the sim", says: "Waits for someone to try it in the sim, alone or with a second pilot" },
  item: { icon: Puzzle, color: "text-faint", name: "Needs another item", says: "Waits for another item to be done first" },
}

export function KindIcon({ note, className = "" }: { note: Note; className?: string }) {
  const look = isWork(note) ? STATUS[text(note.header["status"])] : undefined
  // A project keeps its own icon, in its status's color, so it's told from its items.
  const Icon = (note.kind === "item" ? look?.icon : undefined) ?? ICON[note.kind] ?? BookOpen
  return <Icon aria-label={look?.name} aria-hidden={!look} className={`size-4 shrink-0 ${look?.color ?? "text-faint"} ${className}`} strokeWidth={1.75} />
}

export function TypeIcon({ note, className = "" }: { note: Note; className?: string }) {
  const look = TYPE[text(note.header["type"])]
  if (!look) return null
  return (
    <span title={look.name} className={`shrink-0 ${className}`}>
      <look.icon aria-label={look.name} className={`size-4 ${look.color}`} strokeWidth={1.75} />
    </span>
  )
}
/** A title's only markup is `code`. */
export function Title({ children }: { children: string }) {
  return (
    <span className="title">
      {children.split(/(`[^`]+`)/).map((piece, i) => (piece.startsWith("`") && piece.length > 1 ? <code key={i}>{piece.slice(1, -1)}</code> : piece))}
    </span>
  )
}

/** A note's text as plain words, for where its links and code can't show. */
export function plain(source: string): string {
  return source
    .replace(/\s*\(\[[^\]]+\]\([^)]+\)\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`|\*\*/g, "")
    .replace(/^\s*- /gm, "")
    .replace(/\s+/g, " ")
    .trim()
}

/** The sim and the aircraft, which Dual Input works with and isn't made of. */
export const isOutside = (part: string) => /^(aircraft|sim)(\/|$)/.test(part)

/** What each of the two groups of parts is called, wherever it's listed. */
export const OURS = "Parts of Dual Input"
export const OUTSIDE = "What it works with"

/** The top parts: Dual Input's own, or what it works with, the sim first. */
export function tops(memory: Memory, outside: boolean): Note[] {
  const parts = memory.below().filter(({ name }) => isOutside(name) === outside)
  return outside ? parts.sort((a, b) => b.name.localeCompare(a.name)) : parts
}

const THIS_YEAR = new Date().getFullYear()

export const monthAndDay = (date: string) => new Date(`${date}T00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" })

/** A date, with its year unless it's this one. */
export const day = (date: string) => (date.startsWith(String(THIS_YEAR)) ? monthAndDay(date) : `${monthAndDay(date)}, ${date.slice(0, 4)}`)

export function Key({ children }: { children: string }) {
  return <kbd className="rounded-xl border border-border px-1.5 font-sans text-[11px] leading-[18px] text-faint">{children}</kbd>
}
