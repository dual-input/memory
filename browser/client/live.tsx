// The notes as they are on disk right now. An agent may be writing them while the page is open, so a note
// that was just written lights up for a moment, and an item that got another status moves to its new place.

import { createContext, useContext, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"

import { isWork, Memory, type Note, parse, text } from "../../src/notes.ts"
import type { Releases } from "../../src/releases.ts"
import { still } from "./kit/kit.tsx"

/** The notes' code that has colors, as HTML, by its text. It comes with the notes, so they never show without it. */
export const colors = new Map<string, string>()

/** Dual Input's releases, and the one each change went out in, as of the notes shown. */
export const releases: Releases = { all: [], of: {}, since: {} }

/** When each note that changed while the page was open was written, by its file. */
export const Written = createContext(new Map<string, number>())

interface Live {
  memory?: Memory
  written: Map<string, number>
  /** Why there's no memory to show. */
  problem?: string
}

export function useMemory(): Live {
  const [shown, setShown] = useState<Live>({ written: new Map() })
  const held = useRef(new Map<string, string>())
  useEffect(() => {
    const read = async () => {
      const now = (await (await fetch("/api/notes.json")).json()) as { files: { file: string; source: string }[]; colors: Record<string, string>; releases: Releases }
      const { files } = now
      Object.assign(releases, now.releases)
      for (const [code, html] of Object.entries(now.colors)) colors.set(code, html)
      const before = held.current
      held.current = new Map(files.map(({ file, source }) => [file, source]))
      const memory = new Memory(files.map(({ file, source }) => parse(file, source)))
      if (before.size === 0) return setShown({ memory, written: new Map() })
      const changed = files.filter(({ file, source }) => before.get(file) !== source)
      const moved = changed.flatMap(({ file }) => {
        const was = before.get(file)
        const note = memory.at(file)
        return was !== undefined && note && isWork(note) && text(parse(file, was).header["status"]) !== text(note.header["status"]) ? [note.name] : []
      })
      carry(moved, () => setShown(({ written }) => ({ memory, written: new Map([...written, ...changed.map(({ file }) => [file, Date.now()] as const)]) })))
    }
    void read().catch(() => setShown((now) => (now.memory ? now : { ...now, problem: "The memory couldn't be read. Reload the page to try again." })))
    import.meta.hot?.on("notes", read)
  }, [])
  return shown
}

/** Shows the new state with the rows of the notes named carried from where they were to where they are. */
function carry(names: string[], show: () => void): void {
  const rows = () => names.map((name) => document.querySelector<HTMLElement>(`[data-item="${CSS.escape(name)}"]`)?.closest("li"))
  const mark = (on: boolean) => rows().forEach((row, i) => row && (row.style.viewTransitionName = on ? `note-${i}` : ""))
  if (!("startViewTransition" in document) || still() || !rows().some(Boolean)) return show()
  mark(true)
  const moving = document.startViewTransition(() => {
    mark(false)
    flushSync(show)
    mark(true)
  })
  void moving.finished.finally(() => mark(false))
}

/** A light over a row or a card whose note was written just now, which fades. */
export function JustWritten({ note, className = "rounded-2xl" }: { note: Note; className?: string }) {
  const at = useContext(Written).get(note.file)
  if (!at || Date.now() - at > 4000) return null
  return <span key={at} aria-hidden className={`lit pointer-events-none absolute inset-0 ${className}`} />
}
