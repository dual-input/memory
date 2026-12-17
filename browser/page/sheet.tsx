// A note opened over the page it was picked from, in the middle of the screen, with its text on the
// left and what its header says on the right.

import { ArrowLeft, ChevronDown, ChevronUp, type LucideIcon, X } from "lucide-react"
import { useEffect, useRef } from "react"

import { isWork, type Memory, type Note } from "../../src/notes.ts"
import { CopyButton } from "./copy.tsx"
import { factsOf, Reading } from "./note.tsx"

interface Props {
  memory: Memory
  note: Note
  /** The items the page shows, in its order, to step through. */
  among: Note[]
  open: (to: Note) => void
  step: (to: Note) => void
  close: () => void
}

export function Sheet({ memory, note, among, open, step, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => dialog.current?.showModal(), [])
  useEffect(() => {
    void scroller.current?.scrollTo(0, 0)
    scroller.current?.focus({ preventScroll: true })
  }, [note.file])

  const at = among.findIndex((other) => other.file === note.file)
  const by = (steps: number) => {
    const to = among[at + steps]
    if (at >= 0 && to) step(to)
  }
  const facts = factsOf(memory, note, open)
  return (
    <dialog
      ref={dialog}
      aria-label={note.title}
      onClose={close}
      onClick={(event) => event.target === dialog.current && close()}
      onKeyDown={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.target !== scroller.current) return
        const steps = { j: 1, ArrowRight: 1, k: -1, ArrowLeft: -1 }[event.key]
        if (steps) by(steps)
      }}
      className="arrive m-auto h-[min(54rem,calc(100dvh-5rem))] max-h-none w-[min(72rem,calc(100vw-4rem))] max-w-none overflow-hidden border-border bg-background p-0 max-md:size-full md:rounded-2xl md:border md:shadow-2xl md:shadow-black/40"
    >
      <div className="flex h-full flex-col">
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-hairline pl-2.5 pr-2">
          {at < 0 ? (
            <Press icon={ArrowLeft} label="Back" onClick={() => history.back()} />
          ) : (
            <>
              <Press icon={ChevronUp} label="The one before (K)" off={at === 0} onClick={() => by(-1)} />
              <Press icon={ChevronDown} label="The next one (J)" off={at === among.length - 1} onClick={() => by(1)} />
              <span className="ml-1.5 text-xs tabular-nums text-faint">
                {at + 1} of {among.length}
              </span>
            </>
          )}
          <span className="flex-1" />
          {isWork(note) && <CopyButton note={note} />}
          <Press icon={X} label="Close (Esc)" onClick={close} />
        </header>
        <div className="flex min-h-0 flex-1">
          <div ref={scroller} tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto px-5 pb-16 pt-6 outline-none md:px-10 md:pt-8">
            <div key={note.file} className="mx-auto max-w-[43rem]">
              <Reading memory={memory} note={note} open={open} facts={facts} factsClass="lg:hidden" />
            </div>
          </div>
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-hairline bg-panel px-5 py-8 lg:block">
            <dl className="flex flex-col gap-4 text-[13px]">
              {facts.map(([name, value]) => (
                <div key={name}>
                  <dt className="mb-1 text-xs text-faint">{name}</dt>
                  <dd className="flex min-w-0 flex-col items-start gap-1 text-body">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </dialog>
  )
}

function Press({ icon: Icon, label, off, onClick }: { icon: LucideIcon; label: string; off?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={off} onClick={onClick} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-35">
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </button>
  )
}
