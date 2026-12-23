// One note, to read: what it answers, its text, and what it hangs together with.

import { ExternalLink, FileCode, Folder } from "lucide-react"
import { Marked, type Token, type Tokens } from "marked"
import { type MouseEvent, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { progress, rank, resting, waiting } from "../../../src/find.ts"
import { answer, from, isDropped, isMinor, isWork, list, type Memory, type Note, slug, text } from "../../../src/notes.ts"
import { DATE, day, ICON, KindIcon, ONE, STATUS, Title, TypeIcon, WAIT } from "../kit/kinds.tsx"
import { still } from "../kit/kit.tsx"
import { colors, releases } from "../live.tsx"

export const CODE = "https://github.com/dual-input/dualinput"

/** A link to GitHub, the only kind that leaves the memory, opens beside it and has a mark that says so. */
export const AWAY = { target: "_blank", rel: "noreferrer" }
export const Away = () => <ExternalLink aria-label="Opens on GitHub" className="relative -top-px size-3.5 shrink-0 text-faint" strokeWidth={1.75} />

type Facts = [name: string, values: ReactNode[]][]

/** What a note's header says about it, each with its name, short of what `Context` says under its title. */
export function factsOf(memory: Memory, note: Note, open: (to: Note) => void): Facts {
  const header = (field: string) => list(note.header[field])
  const links = (names: string[], of: Map<string, Note>) => names.flatMap((name) => of.get(name) ?? []).map((to) => <NoteLink key={to.file} note={to} open={open} />)
  const facts: Facts = [
    [isWork(note) ? "Status" : "Kind", [<WithIcon key="1" icon={<KindIcon note={note} />}>{isWork(note) ? (STATUS[text(note.header["status"])]?.name ?? "") : (ONE[note.kind] ?? note.kind)}</WithIcon>]],
    ["Waits for", [...(waiting(memory, note).includes("sim") ? [<span key="sim">{WAIT["sim"]?.says.replace("Waits for s", "S")}</span>] : []), ...links(header("needs"), memory.notes)]],
    ["Project", links(header("project"), memory.notes)],
    ["Led to", links(header("led_to"), memory.notes)],
    ["Evidence", header("evidence")],
    ["Seen on", header("seen_on")],
    ["Related words", header("also")],

    [note.kind === "change" ? "Landed" : "Since", [day(note.date)]],
    ["Released", note.kind === "change" && releases.all.length > 0 ? [<Released key="1" version={releases.of[note.file]} />] : []],
  ]
  return facts.filter(([, values]) => values.length > 0)
}

/** The release a change went out in, and when. */
function Released({ version }: { version: string | undefined }) {
  const release = releases.all.find((one) => one.version === version)
  if (!release) return "Not yet"
  return (
    <span className="inline-flex items-center gap-1.5">
      <a {...AWAY} href={`${CODE}/releases/tag/${release.version}`} className="inline-flex items-center gap-1.5 hover:text-primary hover:underline">
        {release.version}
        <Away />
      </a>
      on {day(release.date)}
    </span>
  )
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

/** How a sentence goes from what an item is to the part it's in. */
const TO: Record<string, string> = { bug: "Bug in", feature: "Feature for", question: "Question about", test: "Test of", upkeep: "Upkeep of" }

/**
 * What a note is about, as a sentence under its title, so a reader who opens one out of nowhere knows
 * where they are before they read it. Dual Input's own parts come before the sim and the aircraft.
 */
function Context({ memory, note, open }: { memory: Memory; note: Note; open: (to: Note) => void }) {
  const parts = note.about.toSorted((a, b) => rank(a) - rank(b)).flatMap((name) => memory.parts.get(name) ?? [])
  if (parts.length === 0) return null
  const words = note.kind === "item" ? (TO[text(note.header["type"])] ?? "About") : note.kind === "change" ? "Change to" : "About"
  return (
    <p className="mt-4 flex gap-2 text-[14.5px] leading-6 text-muted">
      {note.kind === "item" && <TypeIcon note={note} className="mt-1" />}
      <span className="text-pretty">
        {isMinor(note) ? `Minor ${words.toLowerCase()}` : words}{" "}
        {parts.map((part, i) => (
          <span key={part.name}>
            {i > 0 && (i < parts.length - 1 ? ", " : parts.length > 2 ? ", and " : " and ")}
            <PartLink part={part} open={open} />
          </span>
        ))}
      </span>
    </p>
  )
}

/** A part's name in a sentence, with what it is on a card by it, so a reader who meets the name needn't leave. */
function PartLink({ part, open }: { part: Note; open: (to: Note) => void }) {
  const [near, setNear] = useState<Spot>()
  return (
    <>
      <button type="button" onClick={() => open(part)} onMouseEnter={(event) => setNear(spotBy(event.currentTarget, part))} onMouseLeave={() => setNear(undefined)} className="group whitespace-nowrap font-medium text-foreground hover:text-primary">
        <span className="ml-0.5 mr-1 inline-block align-[-2px] group-hover:[&_svg]:text-primary">
          <PartIcon />
        </span>
        {text(part.header["name"])}
      </button>
      {near && <Near {...near} />}
    </>
  )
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
      {!note.isPart && note.kind !== "project" && <Context memory={memory} note={note} open={open} />}
      {!isWork(note) && isDropped(note) && <p className="mt-4 rounded-4xl bg-warning/12 px-3.5 py-2.5 text-[13.5px] text-warning">Dropped on {day(text(note.header["dropped"]))}, with nothing in its place.</p>}
      {facts.length > 0 && (
        <dl className={`mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[13px] ${factsClass}`}>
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
      {note.body && <Prose memory={memory} note={note} source={note.body} open={open} className="mt-4" />}

      {note.history.length > 0 && <History memory={memory} note={note} open={open} />}
      <Related title="Rests on" notes={basis} open={open} />
      <Related title="Its items" notes={items} open={open} />
      <Related title={note.kind === "finding" ? "Decisions that rest on it" : "Named by"} notes={rests.filter((other) => !items.includes(other))} open={open} />
      <Related title="Mentioned in" notes={links} open={open} />
      <CodeFiles note={note} />
    </>
  )
}

/** The files of Dual Input's code a note names. What a change's commits did to them shows on its own (./diffs.tsx). */
export function CodeFiles({ note }: { note: Note }) {
  if (note.code.length === 0) return null
  return (
    <Section title="Code">
      <ul className="-mx-2.5">
        {note.code.map((file) => {
          const cut = file.replace(/\/$/, "").lastIndexOf("/") + 1
          const Icon = /\.\w+$/.test(file) ? FileCode : Folder
          return (
            <li key={file}>
              <a {...AWAY} href={`${CODE}/blob/main/${file}`} className="flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 hover:bg-hover">
                <Icon className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
                <span className="truncate font-mono text-[12.5px] text-faint">
                  {file.slice(0, cut)}
                  <span className="text-foreground">{file.slice(cut)}</span>
                </span>
                <Away />
              </a>
            </li>
          )
        })}
      </ul>
    </Section>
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
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="mb-1.5 text-[13px] font-medium text-muted">{title}</h2>
      {children}
    </section>
  )
}

/** How many a list shows before it asks. */
const MANY_ENOUGH = 10

export function Related({ title, notes, open }: { title: string; notes: Note[]; open: (to: Note) => void }) {
  const [all, setAll] = useState(false)
  if (notes.length === 0) return null
  const shown = all || notes.length <= MANY_ENOUGH + 2 ? notes : notes.slice(0, MANY_ENOUGH)
  return (
    <Section title={title}>
      <ul className="-mx-2.5">
        {shown.map((note) => (
          <li key={note.file}>
            <button type="button" onClick={() => open(note)} className="flex w-full gap-2.5 rounded-2xl px-2.5 py-1.5 text-left text-[13.5px] leading-[1.5] text-body hover:bg-hover hover:text-foreground">
              <KindIcon note={note} className="mt-[3px]" />
              {note.isPart ? text(note.header["name"]) : <Title>{note.title}</Title>}
            </button>
          </li>
        ))}
      </ul>
      {shown.length < notes.length && (
        <button type="button" onClick={() => setAll(true)} className="mt-1 text-[13px] text-muted hover:text-foreground">
          Show all {notes.length}
        </button>
      )}
    </Section>
  )
}

export function History({ memory, note, open }: { memory: Memory; note: Note; open: (to: Note) => void }) {
  return (
    <Section title="History">
      <ol className="ml-[3px] mt-3 border-l border-border">
        {note.history.map((entry, i) => (
          <li key={i} className="relative pb-5 pl-5 last:pb-0">
            <span className="absolute -left-[4.5px] top-[7px] size-2 rounded-full bg-faint" />
            <p className="text-[13px] text-faint">Until {day(entry.date)}</p>
            <Prose memory={memory} note={note} source={entry.text} open={open} className="mt-0.5 !text-[14px]" />
          </li>
        ))}
      </ol>
    </Section>
  )
}

interface Spot {
  note: Note
  x: number
  y: number
}

const spotBy = (link: HTMLElement, note: Note): Spot => {
  const box = link.getBoundingClientRect()
  return { note, x: Math.max(8, Math.min(box.left, innerWidth - 340)), y: box.bottom + 8 }
}

/** What a link leads to, on a card below it: a note's question and answer, or a part's name and what it is. */
function Near({ note, x, y }: Spot) {
  const says = note.isPart ? note.title : answer(note)
  return (
    <span role="tooltip" style={{ left: x, top: y }} className="card pop-in pointer-events-none fixed z-40 flex w-80 origin-top-left gap-2.5 whitespace-normal px-3 py-2.5 text-[13px] font-normal leading-[1.45] text-foreground max-md:hidden">
      <KindIcon note={note} className="mt-0.5" />
      <span className="min-w-0">
        <span className="font-medium">{note.isPart ? text(note.header["name"]) : <Title>{note.title}</Title>}</span>
        {says && (
          <span className="mt-0.5 block text-muted">
            <Title>{says}</Title>
          </span>
        )}
      </span>
    </span>
  )
}

const escaped = (source: string) => source.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

/** The heading a link leads to in the note it opens, until that note shows. */
let wanted = ""

/** A note's text. Its links to other notes open here, and any HTML in it shows as text, since anyone can send a note. */
export function Prose({ memory, note, source, open, className }: { memory: Memory; note: Note; source: string; open: (to: Note) => void; className?: string }) {
  const [near, setNear] = useState<Spot>()
  const html = useMemo(() => {
    const marked = new Marked({ gfm: true })
    marked.use({
      renderer: {
        html: ({ text }: Tokens.HTML | Tokens.Tag) => escaped(text),
        text(token: Tokens.Text | Tokens.Escape) {
          if ("tokens" in token && token.tokens) return this.parser.parseInline(token.tokens)
          const words = "escaped" in token && token.escaped ? token.text : escaped(token.text)
          return words.replace(new RegExp(DATE, "g"), '<span class="whitespace-nowrap">$1</span>')
        },
        heading({ tokens, text, depth }: Tokens.Heading) {
          return `<h${depth} id="${slug(text)}">${this.parser.parseInline(tokens)}</h${depth}>`
        },
        code: ({ text }: Tokens.Code) => `<pre><code>${colors.get(text) ?? escaped(text)}</code></pre>`,
        codespan: ({ text }: Tokens.Codespan) => `<code>${colors.get(text) ?? escaped(text)}</code>`,
        link({ href, tokens }: Tokens.Link) {
          const words = this.parser.parseInline(tokens as Token[])
          if (href.startsWith("#")) return `<a href="${escaped(href)}">${words}</a>`
          if (/^https?:/.test(href)) return `<a href="${escaped(href)}" target="_blank" rel="noreferrer">${words}</a>`
          const to = /^[a-z]+:/i.test(href) ? undefined : memory.at(from(note.file, href))
          // An item or a project shows its status after its link. Its icon goes in once the text shows.
          const status = to && isWork(to) ? `&#8288;<span class="status" data-status-of="${to.file}"></span>` : ""
          return to ? `<a href="/${to.isPart ? `part/${to.name}` : `?note=${to.name}`}" data-file="${to.file}" data-heading="${escaped(href.split("#")[1] ?? "")}">${words}</a>${status}` : `<a class="missing">${words}</a>`
        },
      },
    })
    return (marked.parse(source) as string).replaceAll("<table>", '<div class="table"><table>').replaceAll("</table>", "</table></div>")
  }, [memory, note, source])

  const shown = useRef<HTMLDivElement>(null)
  const heading = (id: string) => shown.current?.querySelector(`#${CSS.escape(id)}`)
  const [statuses, setStatuses] = useState<HTMLElement[]>([])
  useLayoutEffect(() => setStatuses([...(shown.current?.querySelectorAll<HTMLElement>("[data-status-of]") ?? [])]), [html])
  // The note a link opened shows from its top first, so its heading waits a frame.
  useEffect(() => {
    const to = wanted && heading(wanted)
    if (!to) return
    wanted = ""
    requestAnimationFrame(() => to.scrollIntoView())
  }, [html])

  const linked = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLElement>("a[data-file]")
    return link ? { link, to: memory.at(link.dataset["file"] ?? "") } : undefined
  }
  return (
    <>
      <div
        ref={shown}
        className={`prose ${className ?? ""}`}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey) return
          const within = (event.target as HTMLElement).closest('a[href^="#"]')?.getAttribute("href")?.slice(1)
          if (within) {
            event.preventDefault()
            return heading(within)?.scrollIntoView({ behavior: still() ? "auto" : "smooth" })
          }
          const found = linked(event)
          if (!found?.to) return
          event.preventDefault()
          wanted = found.link.dataset["heading"] ?? ""
          open(found.to)
        }}
        onMouseOver={(event) => {
          const found = linked(event)
          if (!found?.to) return setNear(undefined)
          setNear(spotBy(found.link, found.to))
        }}
        onMouseLeave={() => setNear(undefined)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {near && <Near {...near} />}
      {statuses.map((spot, i) => {
        const to = memory.at(spot.dataset["statusOf"] ?? "")
        return to && createPortal(<KindIcon note={to} className="!size-[1.05em]" />, spot, `${i}`)
      })}
    </>
  )
}
