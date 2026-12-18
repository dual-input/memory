// What to paste to an AI agent to start on an item or a project, a click away wherever it shows, or on
// several items selected together.

import { Check, type LucideIcon, Sparkles, X } from "lucide-react"
import { useEffect, useState } from "react"

import { type Note, text } from "../../../src/notes.ts"
import { SECONDARY } from "../kit/kit.tsx"

type Said = "copied" | "failed" | undefined

/**
 * What to paste to an agent to start on these. Each item is named with its file, and an item's project says how
 * its work is done, so each project they're part of is named once, to read first.
 */
export function promptFor(notes: Note[]): string {
  const clean = (title: string) => title.replaceAll("`", "")
  const projectOf = (note: Note) => text(note.header["project"])
  const [first] = notes
  if (notes.length === 1 && first) {
    const project = projectOf(first)
    return `${first.kind === "project" ? "Let's work on this project" : "Let's tackle this"}: ${clean(first.title)}\n(${first.file} in the project memory${project ? `, part of notes/projects/${project}.md, so read that first` : ""})`
  }
  const projects = [...new Set(notes.map(projectOf).filter(Boolean))]
  const lines = notes.map((note) => `- ${clean(note.title)} (${note.file})`).join("\n")
  const read =
    projects.length === 0
      ? ""
      : projects.length === 1
        ? `\n${notes.every((note) => projectOf(note) === projects[0]) ? "They're all" : "Some of them are"} part of notes/projects/${projects[0]}.md, so read that first.`
        : `\nSome of them are part of projects, so read those first: ${projects.map((project) => `notes/projects/${project}.md`).join(", ")}.`
  return `Let's tackle these ${notes.length} items in the project memory:\n${lines}${read}`
}

/** Puts words on the clipboard, and says for a moment how it went. */
export function useCopy(): [Said, (words: string) => void] {
  const [said, setSaid] = useState<Said>()
  useEffect(() => {
    if (!said) return
    const soon = setTimeout(() => setSaid(undefined), 1600)
    return () => clearTimeout(soon)
  }, [said])
  return [said, (words) => void copy(words).then((done) => setSaid(done ? "copied" : "failed"))]
}

async function copy(words: string): Promise<boolean> {
  // A browser keeps its clipboard from a page on plain http, which this is on any PC but its own.
  if (navigator.clipboard) return navigator.clipboard.writeText(words).then(() => true, () => false)
  const area = document.createElement("textarea")
  area.value = words
  area.style.cssText = "position:fixed;opacity:0"
  document.body.append(area)
  area.select()
  const done = document.execCommand("copy")
  area.remove()
  return done
}

const LOOK: Record<string, [LucideIcon, string, string]> = {
  copied: [Check, "text-success", "Copied"],
  failed: [X, "text-trouble", "Couldn't copy"],
}

/** Copies the prompt for one item or project, or for every item selected. */
export function CopyButton({ notes, label = "Copy prompt", title = "Copies a line to paste to your AI agent, to start on this" }: { notes: Note[]; label?: string; title?: string }) {
  const [said, press] = useCopy()
  const [Icon, color, words] = LOOK[said ?? ""] ?? [Sparkles, "text-primary", label]
  return (
    <button type="button" onClick={() => press(promptFor(notes))} title={title} className={SECONDARY}>
      <Icon key={said} className={`size-3.5 ${color} ${said ? "zoom-in" : ""}`} strokeWidth={said ? 2.25 : 1.75} />
      {words}
    </button>
  )
}

export function CopyIcon({ note, className }: { note: Note; className: string }) {
  const [said, press] = useCopy()
  const [Icon, color, words] = LOOK[said ?? ""] ?? [Sparkles, "", "Copy prompt"]
  return (
    <span data-said={said} className={`prompt ${className} rounded-2xl ${said ? "" : "opacity-0 focus-within:opacity-100 group-hover:opacity-100"}`}>
      <button type="button" onClick={() => press(promptFor([note]))} aria-label={words} title={words} className="grid size-7 place-items-center rounded-2xl text-muted hover:bg-hover hover:text-foreground">
        <Icon key={said} className={`size-3.5 ${color} ${said ? "zoom-in" : ""}`} strokeWidth={said ? 2.25 : 1.75} />
      </button>
    </span>
  )
}
