// A note opened over the page it was picked from, in the middle of the screen, with its text on the
// left and what its header says on the right.

import { ArrowLeft, ChevronDown, ChevronUp, type LucideIcon, X } from "lucide-react"
import { type CSSProperties, useEffect, useRef, useState } from "react"

import { isWork, type Memory, type Note, text } from "../../../src/notes.ts"
import { Title } from "../kit/kinds.tsx"
import { CopyButton } from "./copy.tsx"
import { Diffs } from "./diffs.tsx"
import { still } from "../kit/kit.tsx"
import { SelectButton, useSelecting } from "../kit/selecting.tsx"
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
  // Once the title has scrolled away, the header says it, so a reader halfway down still knows what they're reading.
  const [titled, setTitled] = useState(false)
  useEffect(() => {
    const title = scroller.current?.querySelector("h1")
    if (!title) return
    const watch = new IntersectionObserver(([seen]) => setTitled(seen ? !seen.isIntersecting : false), { root: scroller.current })
    watch.observe(title)
    return () => watch.disconnect()
  }, [note.file])

  const at = among.findIndex((other) => other.file === note.file)
  // A note stepped to comes in the way the step went.
  const turn = useRef<string>(undefined)
  const by = (steps: number) => {
    const to = among[at + steps]
    if (at < 0 || !to) return
    turn.current = `${steps * 8}px`
    step(to)
  }
  const leave = () => {
    if (still()) return close()
    dialog.current?.classList.add("leaving")
    setTimeout(close, 100)
  }
  const facts = factsOf(memory, note, open)
  const selecting = useSelecting()
  const selected = selecting?.notes ?? []
  return (
    <dialog
      ref={dialog}
      aria-label={note.title}
      onClose={close}
      onCancel={(event) => {
        event.preventDefault()
        leave()
      }}
      onClick={(event) => event.target === dialog.current && leave()}
      onKeyDown={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        // Space and x select the item being read, as they do a row, so a list can be read through and chosen from here.
        if ((event.key === " " || event.key === "x") && selecting && note.kind === "item") {
          event.preventDefault()
          return selecting.toggle(note)
        }
        const steps = { j: 1, ArrowDown: 1, ArrowRight: 1, k: -1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
        if (!steps || at < 0) return
        event.preventDefault()
        by(steps)
      }}
      className="card pop-in m-auto h-[min(54rem,calc(100dvh-5rem))] max-h-none w-[min(72rem,calc(100vw-4rem))] max-w-none overflow-hidden p-0 shadow-2xl max-md:size-full max-md:rounded-none max-md:border-0"
    >
      <div className="flex h-full flex-col">
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-hairline pl-2.5 pr-2">
          {at < 0 ? (
            <Press icon={ArrowLeft} label="Back" onClick={() => history.back()} />
          ) : (
            <Steps at={at} of={among.length} by={by} />
          )}
          <span aria-hidden={!titled} className={`min-w-0 flex-1 truncate px-3 text-[13px] font-medium max-sm:px-0 transition-[opacity,translate] duration-150 ${titled ? "" : "translate-y-1 opacity-0"}`}>
            <Title>{note.isPart ? text(note.header["name"]) : note.title}</Title>
          </span>
          <SelectButton note={note} />
          {/* While items are selected, the prompt is for all of them, this one or not. */}
          {selected.length > 0 ? <CopyButton notes={selected} label={`Copy prompt for ${selected.length}`} title="Copies a prompt to paste to your AI agent, to start on all the items selected" /> : isWork(note) && <CopyButton notes={[note]} />}
          <Press icon={X} label="Close (Esc)" onClick={leave} />
        </header>
        <div className="flex min-h-0 flex-1">
          <div ref={scroller} tabIndex={-1} className="@container min-w-0 flex-1 overflow-y-auto px-5 pb-16 pt-4 outline-none md:px-10 md:pt-8">
            {/* As much room above the title as beside it, whatever the text's width leaves. */}
            <div key={note.file} style={{ "--turn": turn.current } as CSSProperties} className={`mx-auto max-w-[43rem] pt-[max(0px,calc((100cqw-43rem)/2))] ${turn.current ? "turn-in" : ""}`}>
              <Reading memory={memory} note={note} open={open} facts={facts} factsClass="lg:hidden" />
              {note.kind === "change" && <Diffs note={note} className="mt-10" />}
            </div>
          </div>
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-hairline px-6 pb-6 pt-5 lg:block">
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

/** Where a note is among the ones beside it, and the way to the one before and the next. */
export function Steps({ at, of, by }: { at: number; of: number; by: (steps: number) => void }) {
  return (
    <>
      <Press icon={ChevronUp} label="The one before (↑)" off={at === 0} onClick={() => by(-1)} />
      <Press icon={ChevronDown} label="The next one (↓)" off={at === of - 1} onClick={() => by(1)} />
      <span className="ml-1.5 whitespace-nowrap text-xs tabular-nums text-faint max-sm:hidden">
        {at + 1} of {of}
      </span>
    </>
  )
}

function Press({ icon: Icon, label, off, onClick }: { icon: LucideIcon; label: string; off?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={off} onClick={onClick} className="grid size-8 shrink-0 place-items-center rounded-2xl text-muted hover:bg-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-35">
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </button>
  )
}
