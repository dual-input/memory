// One note, to read: what it answers, its text, and what it hangs together with.

import { FileCode, Folder } from "lucide-react"
import { Marked, type Token, type Tokens } from "marked"
import { type MouseEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react"

import { progress, resting, waiting } from "../../src/find.ts"
import { from, isDropped, isMinor, isWork, list, type Memory, type Note, text } from "../../src/notes.ts"
import { CopyButton } from "./copy.tsx"
import { day, ICON, KindIcon, ONE, STATUS, Title, TYPE, TypeIcon, WAIT } from "./kinds.tsx"

const CODE = "https://github.com/dual-input/dualinput"

type Facts = [name: string, values: ReactNode[]][]

/** What a note's header says about it, each with its name. */
export function factsOf(memory: Memory, note: Note, open: (to: Note) => void): Facts {
  const header = (field: string) => list(note.header[field])
  const links = (names: string[], of: Map<string, Note>) => names.flatMap((name) => of.get(name) ?? []).map((to) => <NoteLink key={to.file} note={to} open={open} />)
  const item = note.kind === "item"
  const facts: Facts = [
    [isWork(note) ? "Status" : "Kind", [<WithIcon key="1" icon={<KindIcon note={note} />}>{isWork(note) ? (STATUS[text(note.header["status"])]?.name ?? "") : (ONE[note.kind] ?? note.kind)}</WithIcon>]],
    ["Type", item ? [<WithIcon key="1" icon={<TypeIcon note={note} />}>{isMinor(note) ? `Minor ${text(note.header["type"])}` : (TYPE[text(note.header["type"])]?.name ?? "")}</WithIcon>] : []],
    ["Waits for", [...(waiting(memory, note).includes("testing") ? [<span key="testing">{WAIT["testing"]?.says.replace("Waits for s", "S")}</span>] : []), ...links(header("needs"), memory.notes)]],
    ["Project", links(header("project"), memory.notes)],
    ["About", note.isPart ? [] : note.about.flatMap((name) => memory.parts.get(name) ?? []).map((part) => <WithIcon key={part.name} icon={<PartIcon />}><NoteLink note={part} open={open} /></WithIcon>)],
    ["Led to", links(header("led_to"), memory.notes)],
    ["Evidence", header("evidence")],
    ["Seen on", header("seen_on")],
    ["Also called", header("also")],
    ["Commits", header("commits").map((hash) => <a key={hash} className="font-mono text-[12.5px] hover:text-primary hover:underline" href={`${CODE}/commit/${hash}`}>{hash}</a>)],
    [note.kind === "change" ? "Landed" : "Since", [day(note.date)]],
  ]
  return facts.filter(([, values]) => values.length > 0)
}

function WithIcon({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      {icon}
      {children}
    </span>
  )
}

function PartIcon() {
  const Icon = ICON["overview"]
  return Icon ? <Icon aria-hidden className="size-3.5 shrink-0 text-faint" strokeWidth={1.75} /> : null
}

/** The parts a note is about, each a way to its page. */
export function Parts({ memory, note, open }: { memory: Memory; note: Note; open: (to: Note) => void }) {
  return note.about.map((name) => {
    const part = memory.parts.get(name)
    return part ? (
      <button key={name} type="button" onClick={() => open(part)} title={part.title.replaceAll("`", "")} className="flex h-6 min-w-0 items-center gap-1.5 rounded-full border border-border px-2.5 text-xs text-muted hover:border-muted hover:text-foreground">
        <PartIcon />
        <span className="truncate">{text(part.header["name"])}</span>
      </button>
    ) : null
  })
}

/** A note beside the list it was picked from. */
export function NotePane({ memory, note, open }: { memory: Memory; note: Note; open: (to: Note) => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => scroller.current?.focus({ preventScroll: true }), [])
  // The line above the title says these already.
  const said = ["Kind", "Status", "Type", "About", "Since", "Landed"]
  return (
    <div ref={scroller} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
      <div className="max-w-[58rem]">
        <article className="arrive mx-auto max-w-[46rem] px-5 pb-24 pt-2 md:px-10 md:pt-12">
          <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
            <KindIcon note={note} />
            <span>{isWork(note) ? `${STATUS[text(note.header["status"])]?.name} ${isMinor(note) ? "minor " : ""}${text(note.header["type"]) || note.kind}` : (ONE[note.kind] ?? note.kind)}</span>
            {!note.isPart && <Parts memory={memory} note={note} open={open} />}
            <span className="ml-auto text-faint">{note.kind === "change" ? "Landed" : "Since"} {day(note.date)}</span>
            {isWork(note) && <CopyButton note={note} />}
          </div>
          <Reading memory={memory} note={note} open={open} facts={factsOf(memory, note, open).filter(([name]) => !said.includes(name))} />
        </article>
      </div>
    </div>
  )
}

/** The title, the text, and everything tied to the note, for whatever frame it's read in. */
export function Reading({ memory, note, open, facts, factsClass = "" }: { memory: Memory; note: Note; open: (to: Note) => void; facts: Facts; factsClass?: string }) {
  const { rests, links } = useMemo(() => resting(memory, note), [memory, note])
  const items = useMemo(() => (note.kind === "project" ? progress(memory, note).items : []), [memory, note])
  const basis = list(note.header["rests_on"]).flatMap((name) => memory.notes.get(name) ?? [])
  return (
    <>
      <h1 className="text-balance text-[22px] font-semibold leading-[1.32] tracking-[-0.017em] md:text-2xl md:leading-[1.3]">
        <Title>{note.isPart ? text(note.header["name"]) : note.title}</Title>
      </h1>
      {note.isPart && (
        <p className="mt-2 text-pretty text-base leading-relaxed text-muted">
          <Title>{note.title}</Title>
        </p>
      )}
      {!isWork(note) && isDropped(note) && <p className="mt-4 rounded-[10px] bg-warning/12 px-3.5 py-2.5 text-[13.5px] text-warning">Dropped on {day(text(note.header["dropped"]))}, with nothing in its place.</p>}
      {facts.length > 0 && (
        <dl className={`mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[13px] ${factsClass}`}>
          {facts.map(([name, values]) => (
            <div key={name} className="contents">
              <dt className="text-faint">{name}</dt>
              <dd className="min-w-0 text-body">
                <Commas values={values} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {note.body && <Prose memory={memory} note={note} source={note.body} open={open} className={factsClass ? "mt-5" : "mt-7"} />}

      {note.history.length > 0 && <History memory={memory} note={note} open={open} />}
      <Related title="Rests on" notes={basis} open={open} />
      <Related title="Its items" notes={items} open={open} />
      <Related title={note.kind === "finding" ? "Decisions that rest on it" : "Named by"} notes={rests.filter((other) => !items.includes(other))} open={open} />
      <Related title="Mentioned in" notes={links} open={open} />
      {note.code.length > 0 && (
        <Section title="Code">
          <ul className="-mx-2.5">
            {note.code.map((file) => {
              const cut = file.replace(/\/$/, "").lastIndexOf("/") + 1
              const Icon = file.endsWith("/") ? Folder : FileCode
              return (
                <li key={file}>
                  <a href={`${CODE}/blob/main/${file}`} className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-hover">
                    <Icon className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
                    <span className="truncate font-mono text-[12.5px] text-faint">
                      {file.slice(0, cut)}
                      <span className="text-foreground">{file.slice(cut)}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </Section>
      )}
    </>
  )
}

function Commas({ values }: { values: ReactNode[] }) {
  return values.map((value, i) => (
    <span key={i}>
      {i > 0 && ", "}
      {value}
    </span>
  ))
}

function NoteLink({ note, open }: { note: Note; open: (to: Note) => void }) {
  return (
    <button type="button" onClick={() => open(note)} className="text-left hover:text-primary hover:underline">
      <Title>{note.isPart ? text(note.header["name"]) : note.title}</Title>
    </button>
  )
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="mb-1.5 text-[13px] font-medium text-muted">{title}</h2>
      {children}
    </section>
  )
}

export function Related({ title, notes, open }: { title: string; notes: Note[]; open: (to: Note) => void }) {
  if (notes.length === 0) return null
  return (
    <Section title={title}>
      <ul className="-mx-2.5">
        {notes.map((note) => (
          <li key={note.file}>
            <button type="button" onClick={() => open(note)} className="flex w-full gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13.5px] leading-[1.5] text-body hover:bg-hover hover:text-foreground">
              <KindIcon note={note} className="mt-[3px]" />
              {note.isPart ? text(note.header["name"]) : <Title>{note.title}</Title>}
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function History({ memory, note, open }: { memory: Memory; note: Note; open: (to: Note) => void }) {
  return (
    <Section title="History">
      <ol className="ml-[3px] mt-3 border-l border-border">
        {note.history.map((entry, i) => (
          <li key={i} className="relative pb-5 pl-5 last:pb-0">
            <span className="absolute -left-[4.5px] top-[7px] size-2 rounded-full bg-faint ring-4 ring-background" />
            <p className="text-[13px] text-faint">Until {day(entry.date)}</p>
            <Prose memory={memory} note={note} source={entry.text} open={open} className="mt-0.5 !text-[14px]" />
          </li>
        ))}
      </ol>
    </Section>
  )
}

const escaped = (source: string) => source.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

/** A note's text. Its links to other notes open here, and any HTML in it shows as text, since anyone can send a note. */
export function Prose({ memory, note, source, open, className }: { memory: Memory; note: Note; source: string; open: (to: Note) => void; className?: string }) {
  const [near, setNear] = useState<{ note: Note; x: number; y: number }>()
  const html = useMemo(() => {
    const marked = new Marked({ gfm: true })
    marked.use({
      renderer: {
        html: ({ text }: Tokens.HTML | Tokens.Tag) => escaped(text),
        link({ href, tokens }: Tokens.Link) {
          const words = this.parser.parseInline(tokens as Token[])
          if (/^https?:/.test(href)) return `<a href="${escaped(href)}" target="_blank" rel="noreferrer">${words}</a>`
          const to = /^[a-z]+:/i.test(href) ? undefined : memory.at(from(note.file, href))
          return to ? `<a href="/${to.isPart ? `part/${to.name}` : `?note=${to.name}`}" data-file="${to.file}">${words}</a>` : `<a class="missing">${words}</a>`
        },
      },
    })
    return (marked.parse(source) as string).replaceAll("<table>", '<div class="table"><table>').replaceAll("</table>", "</table></div>")
  }, [memory, note, source])

  const linked = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLElement>("a[data-file]")
    return link ? { link, to: memory.at(link.dataset["file"] ?? "") } : undefined
  }
  return (
    <>
      <div
        className={`prose ${className ?? ""}`}
        onClick={(event) => {
          const to = linked(event)?.to
          if (!to || event.ctrlKey || event.metaKey || event.shiftKey) return
          event.preventDefault()
          open(to)
        }}
        onMouseOver={(event) => {
          const found = linked(event)
          if (!found?.to) return setNear(undefined)
          const box = found.link.getBoundingClientRect()
          setNear({ note: found.to, x: Math.min(box.left, innerWidth - 340), y: box.bottom + 8 })
        }}
        onMouseLeave={() => setNear(undefined)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {near && (
        <div role="tooltip" style={{ left: near.x, top: near.y }} className="arrive pointer-events-none fixed z-40 flex w-80 gap-2.5 rounded-[10px] border border-border bg-raised px-3 py-2.5 text-[13px] leading-[1.45] shadow-lg shadow-black/25 max-md:hidden">
          <KindIcon note={near.note} className="mt-0.5" />
          <Title>{near.note.title}</Title>
        </div>
      )}
    </>
  )
}
