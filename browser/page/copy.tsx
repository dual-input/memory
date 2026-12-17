// What to paste to an AI agent to start on an item or a project, a click away wherever it shows.

import { Check, type LucideIcon, Sparkles, X } from "lucide-react"
import { useEffect, useState } from "react"

import type { Note } from "../../src/notes.ts"

type Said = "copied" | "failed" | undefined

/** Puts on the clipboard what to paste to an agent to start on an item, and says for a moment how it went. */
function useCopy(note: Note): [Said, () => void] {
  const [said, setSaid] = useState<Said>()
  useEffect(() => {
    if (!said) return
    const soon = setTimeout(() => setSaid(undefined), 1600)
    return () => clearTimeout(soon)
  }, [said])
  return [
    said,
    () => {
      const words = `${note.kind === "project" ? "Let's work on this project" : "Let's tackle this"}: ${note.title.replaceAll("`", "")}\n(${note.file} in the project memory)`
      void copy(words).then((done) => setSaid(done ? "copied" : "failed"))
    },
  ]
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

export function CopyButton({ note }: { note: Note }) {
  const [said, press] = useCopy(note)
  const [Icon, color, words] = LOOK[said ?? ""] ?? [Sparkles, "text-primary", "Copy prompt"]
  return (
    <button type="button" onClick={press} title="Copies a line to paste to your AI agent, to start on this" className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-raised px-2.5 text-[13px] hover:border-faint">
      <Icon className={`size-3.5 ${color}`} strokeWidth={1.75} />
      {words}
    </button>
  )
}

export function CopyIcon({ note, className }: { note: Note; className: string }) {
  const [said, press] = useCopy(note)
  const [Icon, color, words] = LOOK[said ?? ""] ?? [Sparkles, "", "Copy prompt"]
  return (
    <span className={`${className} rounded-lg ${said ? "" : "opacity-0 focus-within:opacity-100 group-hover:opacity-100"}`}>
      <button type="button" onClick={press} aria-label={words} title={words} className="grid size-7 place-items-center rounded-lg text-muted hover:bg-hover hover:text-foreground">
        <Icon className={`size-3.5 ${color}`} strokeWidth={1.75} />
      </button>
    </span>
  )
}
