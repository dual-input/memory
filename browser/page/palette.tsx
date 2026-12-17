// Search, over the page: it answers as the words are typed, and Enter opens the one picked.

import { CornerDownLeft, Search } from "lucide-react"
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react"

import { search } from "../../src/find.ts"
import { answer, type Memory, newest, type Note, text } from "../../src/notes.ts"
import { KindIcon, Title } from "./kinds.tsx"

export function Palette({ memory, open, close }: { memory: Memory; open: (to: Note) => void; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const [at, setAt] = useState(0)
  const found = useMemo(() => (query.trim() ? search(memory, query) : [...memory.notes.values()].sort(newest)).slice(0, 30), [memory, query])

  useEffect(() => dialog.current?.showModal(), [])
  useEffect(() => void dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }), [at, found])

  const pick = (note: Note | undefined) => {
    if (!note) return
    open(note)
    close()
  }
  const press = (event: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (by) {
      event.preventDefault()
      setAt(Math.min(found.length - 1, Math.max(0, at + by)))
    } else if (event.key === "Enter") pick(found[at])
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Search"
      onClose={close}
      onClick={(event) => event.target === dialog.current && close()}
      onKeyDown={press}
      className="arrive m-auto mt-[12vh] w-[min(42rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-raised p-0 shadow-2xl shadow-black/40 max-md:mt-3"
    >
      <label className="flex h-[52px] items-center gap-3 border-b border-hairline px-4">
        <Search className="size-[18px] text-faint" strokeWidth={1.75} />
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setAt(0)
          }}
          placeholder="Ask, or type a few words"
          className="h-full flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint"
        />
      </label>
      <ul role="listbox" aria-label="Notes" className="max-h-[min(26rem,60vh)] overflow-y-auto p-1.5">
        {found.map((note, i) => (
          <li key={note.file} role="option" aria-selected={i === at} onMouseMove={() => i !== at && setAt(i)} onClick={() => pick(note)} className={`flex cursor-pointer gap-2.5 rounded-[10px] px-3 py-2 ${i === at ? "bg-selected" : ""}`}>
            <KindIcon note={note} className="mt-[3px]" />
            <span className="min-w-0 flex-1 text-[13.5px] leading-[1.5]">
              {note.isPart && <span className="font-medium">{text(note.header["name"])}. </span>}
              <Title>{note.title}</Title>
              {answer(note) && (
                <span className="block truncate text-[13px] text-muted">
                  <Title>{answer(note)}</Title>
                </span>
              )}
            </span>
            {i === at && <CornerDownLeft className="mt-[3px] size-4 shrink-0 text-faint" strokeWidth={1.75} />}
          </li>
        ))}
        {found.length === 0 && <li className="px-3 py-8 text-center text-[13.5px] text-faint">No note has those words.</li>}
      </ul>
    </dialog>
  )
}
