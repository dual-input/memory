// The projects, each with how far it is, and the page of one: what it's for and what came of it on the
// left, and its items beside them.

import { ArrowLeft } from "lucide-react"

import { progress, projects, resting } from "../../../src/find.ts"
import { isOpen, type Memory, type Note, text } from "../../../src/notes.ts"
import { PageName, type Place } from "../app.tsx"
import { CopyButton } from "../note/copy.tsx"
import { Items } from "./items.tsx"
import { day, plain, STATUS, Title } from "../kit/kinds.tsx"
import { arriving, CARD } from "../kit/kit.tsx"
import { JustWritten } from "../live.tsx"
import { History, Parts, Prose, Related } from "../note/note.tsx"

export function Projects({ memory, open }: { memory: Memory; open: (to: Note) => void }) {
  const all = projects(memory)
  const groups: [string, Note[]][] = [["", all.filter(isOpen)], ["Finished", all.filter((project) => !isOpen(project))]]
  return (
    <section aria-label="Projects" className="flex min-w-0 flex-1 flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 lg:px-4">
        <PageName name="Projects" count={all.filter(isOpen).length} />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 lg:px-4">
        {all.length === 0 && <p className="px-1 text-[13px] text-faint">No project yet.</p>}
        {groups.map(
          ([title, within]) =>
            within.length > 0 && (
              <section key={title} className="pb-6">
                {title && <h2 className="px-1 pb-2.5 text-[13px] font-medium text-muted">{title}</h2>}
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(26rem,100%),1fr))] gap-3 min-[110rem]:grid-cols-[repeat(auto-fill,34rem)]">
                  {within.map((project, i) => (
                    <ProjectCard key={project.file} at={i} memory={memory} project={project} onClick={() => open(project)} />
                  ))}
                </ul>
              </section>
            ),
        )}
      </div>
    </section>
  )
}

export function ProjectCard({ memory, project, at = 0, onClick }: { memory: Memory; project: Note; at?: number; onClick: () => void }) {
  const first = project.body.split(/\n\s*\n/)[0] ?? ""
  return (
    <li style={arriving(at)} className="rise relative">
      <button type="button" onClick={onClick} className={`relative flex size-full flex-col px-5 pb-4 pt-5 text-left hover:border-faint ${CARD}`}>
        <JustWritten note={project} className="rounded-4xl" />
        <Status project={project} />
        <span className="mt-2 text-balance text-[17px] font-semibold leading-snug tracking-[-0.012em]">
          <Title>{project.title}</Title>
        </span>
        <span className="mt-1.5 line-clamp-3 text-pretty text-[13.5px] leading-[1.55] text-muted">{plain(first)}</span>
        <span className="mt-auto block w-full pt-5">
          <Far memory={memory} project={project} />
        </span>
      </button>
    </li>
  )
}

function Status({ project }: { project: Note }) {
  const look = STATUS[text(project.header["status"])]
  if (!look) return null
  return (
    <span title={look.says} className="flex items-center gap-2 text-[13px]">
      <span className={`flex h-6 items-center gap-1.5 rounded-3xl bg-current/15 px-2 text-xs font-medium ${look.color}`}>
        <look.icon className="size-3.5" strokeWidth={2} />
        {look.name}
      </span>
      <span className="text-faint">since {day(project.date)}</span>
    </span>
  )
}

/** The bar, how many items are done, and where the others are. */
function Far({ memory, project }: { memory: Memory; project: Note }) {
  const { items, done, all } = progress(memory, project)
  const left = ["now", "next", "new", "later"].flatMap((status) => {
    const count = items.filter((item) => item.header["status"] === status).length
    return count > 0 ? [`${count} ${status}`] : []
  })
  return (
    <span className="block">
      <span className="block h-1.5 overflow-hidden rounded-full bg-secondary">
        <span className="grow block h-full rounded-full bg-success" style={{ width: `${all > 0 ? (done / all) * 100 : 0}%` }} />
      </span>
      <span className="mt-2 flex justify-between gap-4 text-xs tabular-nums text-faint">
        <span className="text-muted">{all > 0 ? `${done} of ${all} done` : "No items yet"}</span>
        <span>{left.join(", ")}</span>
      </span>
    </span>
  )
}

export function ProjectPage({ memory, project, place, go, open }: { memory: Memory; project: Note; place: Place; go: (to: Partial<Place>, replace?: boolean) => void; open: (to: Note) => void }) {
  const { landed } = progress(memory, project)
  const { links } = resting(memory, project)
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background lg:flex-row lg:overflow-hidden">
      <section aria-label={project.title} className="flex shrink-0 flex-col border-hairline lg:w-[clamp(23rem,29vw,40rem)] lg:border-r">
        <header className="flex h-12 shrink-0 items-center gap-1 px-2 lg:mt-1 lg:pl-4 lg:pr-5">
          <button type="button" onClick={() => go({ view: "projects" })} className="flex h-8 items-center gap-1.5 rounded-2xl px-2 text-[13px] text-muted hover:bg-hover hover:text-foreground">
            <ArrowLeft className="size-4" strokeWidth={1.75} /> Projects
          </button>
          <span className="ml-auto" />
          <CopyButton notes={[project]} />
        </header>
        <div className="rise min-h-0 flex-1 px-5 pb-8 pt-3 lg:overflow-y-auto lg:px-6 lg:pb-16">
          <Status project={project} />
          <h1 className="mt-2 text-balance text-2xl font-semibold leading-[1.3] tracking-[-0.017em]">
            <Title>{project.title}</Title>
          </h1>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Parts memory={memory} note={project} open={open} />
          </div>
          <div className="mt-6">
            <Far memory={memory} project={project} />
          </div>
          {project.body && <Prose memory={memory} note={project} source={project.body} open={open} className="mt-6" />}
          <Related title="What came of it so far" notes={landed} open={open} />
          {project.history.length > 0 && <History memory={memory} note={project} open={open} />}
          <Related title="Mentioned in" notes={links} open={open} />
        </div>
      </section>
      <Items memory={memory} place={place} go={go} open={open} within={project} heading={(count) => <h2 className="mr-2 pl-2 text-[13px] text-faint lg:pl-1">{count} open</h2>} />
    </div>
  )
}
