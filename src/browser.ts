// The browser: a page for each note and each part, served on this PC. It reads the files on every
// request, so a reload shows an edit, and each filter is a link, so every view has an address.

import { readFileSync } from "node:fs"
import { createServer } from "node:http"
import os from "node:os"
import path from "node:path"

// @ts-ignore: marked comes with no types here, as its one file.
import { Marked } from "../vendor/marked.js"
import { items, resting, search } from "./find.ts"
import { isDropped, isOpen, KINDS, list, load, type Memory, newest, type Note, parentOf, ROOT, STATES, text, WAITS } from "./notes.ts"

const CODE = "https://github.com/dual-input/dualinput"
const MANY: Record<string, string> = { overview: "Parts", "how it works": "How it works", decision: "Decisions", finding: "Findings", item: "Items", change: "Changes" }

export function serve(port: number, lan = false): void {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost")
    if (url.pathname === "/style.css") {
      response.writeHead(200, { "content-type": "text/css; charset=utf-8" })
      response.end(readFileSync(path.join(ROOT, "src/style.css")))
      return
    }
    let status = 200
    let page: string
    try {
      const memory = load()
      const made = route(memory, url)
      if (!made) status = 404
      page = made ?? shell(memory, url, "Not here", `<h1>Nothing is at ${esc(url.pathname)}</h1>`)
    } catch (error) {
      status = 500
      page = `<pre>${esc(String(error instanceof Error ? error.stack : error))}</pre>`
    }
    response.writeHead(status, { "content-type": "text/html; charset=utf-8", "content-security-policy": "default-src 'none'; style-src 'self'; img-src 'self' https:; form-action 'self'" })
    response.end(page)
  })
  server.on("error", (error: NodeJS.ErrnoException) => {
    console.error(error.code === "EADDRINUSE" ? `Port ${port} is taken, maybe by this same browser. Pick another with --port.` : error.message)
    process.exitCode = 1
  })
  // Only this PC can open it, unless it's asked to serve the local network too, such as for a phone.
  server.listen(port, lan ? "0.0.0.0" : "127.0.0.1", () => {
    console.log(`The project memory is on http://localhost:${port}`)
    if (lan) for (const address of onNetwork()) console.log(`and on the local network, on http://${address}:${port}`)
  })
}

/** This PC's addresses on the networks it's in. */
function onNetwork(): string[] {
  return Object.values(os.networkInterfaces())
    .flatMap((found) => found ?? [])
    .filter((found) => found.family === "IPv4" && !found.internal && !found.address.startsWith("169.254."))
    .map((found) => found.address)
}

function route(memory: Memory, url: URL): string | undefined {
  const at = decodeURIComponent(url.pathname)
  if (at === "/") return home(memory, url)
  if (at === "/items") return itemsPage(memory, url)
  if (at === "/search") return searchPage(memory, url)
  if (at.startsWith("/kind/")) {
    const kind = KINDS.find((k) => slug(k) === at.slice(6))
    return kind && kindPage(memory, url, kind)
  }
  if (at.startsWith("/note/")) {
    const note = memory.notes.get(at.slice(6))
    return note && notePage(memory, url, note)
  }
  if (at.startsWith("/part/")) {
    const part = memory.parts.get(at.slice(6))
    return part && partPage(memory, url, part)
  }
  return undefined
}

// The pages.

function home(memory: Memory, url: URL): string {
  const open = items(memory, {})
  const states = STATES.map((state) => [state, open.filter((item) => item.header["state"] === state).length] as const).filter(([, count]) => count > 0)
  return shell(
    memory,
    url,
    "Project memory",
    `<h1>Dual Input's project memory</h1>
    <p class="lead">What we know about Dual Input, one note to a question, each showing today's answer.</p>
    <h2>Parts</h2>
    <div class="parts">${memory
      .below()
      .map(
        (part) => `<section><h3><a href="${hrefOf(part)}">${esc(shown(part))}</a></h3><p>${inline(part.title)}</p>
        ${bare(memory.below(part.name).map((p) => `<a href="${hrefOf(p)}" title="${esc(plain(p.title))}">${esc(shown(p))}</a>`))}</section>`,
      )
      .join("")}</div>
    <h2>Open items</h2>
    <p>${states.map(([state, count]) => `<a href="/items?state=${state}">${count} ${state}</a>`).join(", ")}. <a href="/items?needs=sim">${items(memory, { needs: "sim" }).length} wait on the sim</a>.</p>
    <h2>Newest</h2>
    ${rows(memory, [...memory.notes.values()].sort(newest).slice(0, 12))}`,
  )
}

function partPage(memory: Memory, url: URL, part: Note): string {
  const under = memory.under(part.name)
  const kind = KINDS.find((k) => slug(k) === url.searchParams.get("kind"))
  const chip = (k: string | undefined, count: number) => {
    const on = k === kind
    return `<a class="chip${on ? " on" : ""}"${on ? ' aria-current="true"' : ""} href="${k ? `?kind=${slug(k)}` : "?"}">${k ? MANY[k] : "All"} <span>${count}</span></a>`
  }
  const kinds = KINDS.map((k) => [k, under.filter((note) => note.kind === k)] as const).filter(([, notes]) => notes.length > 0)
  return shell(
    memory,
    url,
    shown(part),
    `${crumbs(memory, part)}
    <h1>${esc(shown(part))}</h1>
    <p class="lead">${inline(part.title)}</p>
    ${dropped(part)}
    ${labels([["Also called", list(part.header["also"]).map(inline)], ["Code", part.code.map(codeLink)]])}
    ${markdown(memory, part, part.body)}
    ${
      under.length > 0
        ? `<nav class="chips">${chip(undefined, under.length)}${kinds.map(([k, notes]) => chip(k, notes.length)).join("")}</nav>
    ${kinds
      .filter(([k]) => !kind || k === kind)
      .map(([k, notes]) => `<h2>${MANY[k]}</h2>${k === "item" ? itemRows(memory, notes, part) : rows(memory, notes.sort(newest), part)}`)
      .join("")}`
        : ""
    }
    ${history(memory, part)}
    ${mentioned(memory, "Mentioned in", memory.mentions(part))}`,
    part,
  )
}

function notePage(memory: Memory, url: URL, note: Note): string {
  const { rests, links } = resting(memory, note)
  const refer = (field: string) => list(note.header[field]).map((name) => (name in WAITS ? WAITS[name as keyof typeof WAITS] : noteLink(memory, name)))
  const seen = list(note.header["seen_on"]).map(esc)
  const closer = rests.filter((other) => other.header["part_of"] === note.name)
  return shell(
    memory,
    url,
    note.title,
    `<p class="kind ${slug(note.kind)}">${esc(note.kind)}${note.kind === "item" ? ` · ${esc(text(note.header["type"]))} · <b class="state">${esc(text(note.header["state"]))}</b>` : ""}</p>
    <h1>${inline(note.title)}</h1>
    ${dropped(note)}
    ${labels([
      ["About", note.about.map((name) => `<a href="/part/${name}">${esc(partName(memory, name))}</a>`)],
      [note.kind === "change" ? "Landed" : "Since", [esc(day(note.date))]],
      ["Evidence", note.header["evidence"] ? [`${esc(text(note.header["evidence"]))}${seen.length > 0 ? `, on ${seen.join(", ")}` : ""}`] : []],
      ["Waits for", refer("needs")],
      ["Part of", refer("part_of")],
      ["Led to", refer("led_to")],
      ["Commits", list(note.header["commits"]).map((hash) => `<a href="${CODE}/commit/${esc(hash)}"><code>${esc(hash)}</code></a>`)],
      ["For pilots", note.header["roadmap"] ? [esc(text(note.header["roadmap"]))] : []],
    ])}
    ${markdown(memory, note, note.body)}
    ${list(note.header["rests_on"]).length > 0 ? `<h2>Rests on</h2>${rows(memory, list(note.header["rests_on"]).flatMap((name) => memory.notes.get(name) ?? []))}` : ""}
    ${note.code.length > 0 ? `<h2>Code</h2>${bare(note.code.map(codeLink))}` : ""}
    ${history(memory, note)}
    ${mentioned(memory, "Smaller items", closer)}
    ${mentioned(memory, note.kind === "finding" ? "Decisions that rest on this" : "Named by", rests.filter((other) => !closer.includes(other)))}
    ${mentioned(memory, "Mentioned in", links)}`,
    note,
  )
}

function itemsPage(memory: Memory, url: URL): string {
  const asked = (key: string) => url.searchParams.get(key) ?? undefined
  const filter = { state: asked("state"), type: asked("type"), needs: asked("needs"), part: asked("part") }
  const all = [...memory.notes.values()].filter((note) => note.kind === "item")
  const found = items(memory, filter)
  const row = (key: string, values: string[], name = (v: string) => v) =>
    `<nav class="chips">${[undefined, ...new Set(values)]
      .map((value) => {
        const to = new URLSearchParams(url.searchParams)
        if (value) to.set(key, value)
        else to.delete(key)
        const on = asked(key) === value
        return `<a class="chip${on ? " on" : ""}"${on ? ' aria-current="true"' : ""} href="/items?${to}">${value ? esc(name(value)) : `Any ${key === "needs" ? "wait" : key}`}</a>`
      })
      .join("")}</nav>`
  const order = ["now", "next", "new", "later", "done", "dropped"]
  return shell(
    memory,
    url,
    "Items",
    `<h1>Items</h1>
    <p class="lead">Everything open, from a typo to a feature. Anyone files one as new, and the user moves it on.</p>
    ${row("state", order.filter((state) => all.some((note) => note.header["state"] === state)))}
    ${row("type", all.map((note) => text(note.header["type"])).sort())}
    ${row("needs", all.flatMap((note) => list(note.header["needs"])).sort(), (v) => (v in WAITS ? `Waits on ${WAITS[v as keyof typeof WAITS]}` : `Waits on ${memory.notes.get(v)?.title ?? v}`))}
    ${
      order
        .map((state) => [state, found.filter((note) => note.header["state"] === state)] as const)
        .filter(([, notes]) => notes.length > 0)
        .map(([state, notes]) => `<h2>${state[0]?.toUpperCase()}${state.slice(1)} <span class="count">${notes.length}</span></h2>${rows(memory, notes)}`)
        .join("") || "<p>None.</p>"
    }`,
  )
}

function kindPage(memory: Memory, url: URL, kind: string): string {
  const notes = memory
    .all()
    .filter((note) => note.kind === kind)
    .sort(newest)
  // A list by month reads as a story for changes, and is as good a way as any to cut the others.
  const months = Map.groupBy(notes, (note) => new Date(`${note.date}T00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }))
  return shell(memory, url, MANY[kind] ?? kind, `<h1>${MANY[kind]}</h1>${[...months].map(([month, group]) => `<h2>${month}</h2>${rows(memory, group)}`).join("")}`)
}

function searchPage(memory: Memory, url: URL): string {
  const query = url.searchParams.get("q") ?? ""
  const found = search(memory, query)
  return shell(memory, url, `${query} · search`, `<h1>${found.length === 0 ? "Nothing" : found.length === 1 ? "1 note" : `${found.length} notes`} for “${esc(query)}”</h1>${rows(memory, found.slice(0, 40))}`)
}

// The pieces.

function shell(memory: Memory, url: URL, title: string, main: string, current?: Note): string {
  const nav = [
    ["/items", "Items"],
    ["/kind/change", "Changes"],
    ["/kind/decision", "Decisions"],
    ["/kind/finding", "Findings"],
    ["/kind/how-it-works", "How it works"],
  ]
    .map(([href, name]) => `<a href="${href}"${url.pathname === href ? ' aria-current="page"' : ""}>${name}</a>`)
    .join("")
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(plain(title))}</title><link rel="stylesheet" href="/style.css"></head>
<body><header><a class="home" href="/">Project memory</a>
<form action="/search" role="search"><input type="search" name="q" placeholder="Search" aria-label="Search" value="${esc(url.searchParams.get("q") ?? "")}"></form>
<nav>${nav}</nav></header>
<aside aria-label="Parts">${branch(memory, undefined, current)}</aside>
<main>${main}</main></body></html>`
}

/** The tree of parts, open along the way to the part or the note on the page. */
function branch(memory: Memory, from: string | undefined, current: Note | undefined): string {
  const parts = memory.below(from)
  if (parts.length === 0) return ""
  return `<ul>${parts
    .map((part) => {
      const open = current?.about.some((name) => name === part.name || name.startsWith(`${part.name}/`))
      const here = current === part
      return `<li><a href="${hrefOf(part)}"${here ? ' aria-current="page"' : open && !current?.isPart ? ' class="has"' : ""}>${esc(shown(part))}</a>${open || !from ? branch(memory, part.name, current) : ""}</li>`
    })
    .join("")}</ul>`
}

function crumbs(memory: Memory, part: Note): string {
  const above: Note[] = []
  for (let up = parentOf(part.name); up; up = parentOf(up)) {
    const found = memory.parts.get(up)
    if (found) above.unshift(found)
  }
  return above.length > 0 ? `<p class="crumbs">${above.map((p) => `<a href="${hrefOf(p)}">${esc(shown(p))}</a> /`).join(" ")}</p>` : ""
}

/** A list of notes: each title, and under it what tells one from another at a glance. */
function rows(memory: Memory, notes: Note[], within?: Note): string {
  if (notes.length === 0) return ""
  return `<ul class="rows">${notes
    .map((note) => {
      const where = note.isPart ? [] : note.about.filter((name) => name !== within?.name).map((name) => partName(memory, name))
      const state = note.kind === "item" ? `<span class="state">${esc(text(note.header["state"]))}</span> ` : isDropped(note) ? '<span class="state">dropped</span> ' : ""
      return `<li class="${slug(note.kind)}"><a href="${hrefOf(note)}">${note.isPart ? esc(shown(note)) : inline(note.title)}</a>
      <small><span class="kind ${slug(note.kind)}">${esc(note.kind === "item" ? text(note.header["type"]) : note.kind)}</span> ${state}${esc(day(note.date))}${where.length > 0 ? ` · ${where.map(esc).join(", ")}` : ""}</small></li>`
    })
    .join("")}</ul>`
}

function itemRows(memory: Memory, notes: Note[], part: Note): string {
  const open = items(memory, { part: part.name })
  const closed = notes.filter((note) => !isOpen(note)).sort(newest)
  return rows(memory, open, part) + (closed.length > 0 ? `<details><summary>${closed.length} closed</summary>${rows(memory, closed, part)}</details>` : "")
}

function mentioned(memory: Memory, title: string, notes: Note[]): string {
  return notes.length > 0 ? `<h2>${title}</h2>${rows(memory, notes)}` : ""
}

function labels(pairs: [string, string[]][]): string {
  const filled = pairs.filter(([, values]) => values.length > 0)
  return filled.length > 0 ? `<dl class="labels">${filled.map(([name, values]) => `<div><dt>${name}</dt><dd>${values.join(", ")}</dd></div>`).join("")}</dl>` : ""
}

function dropped(note: Note): string {
  return note.kind !== "item" && isDropped(note) ? `<p class="dropped">Dropped on ${esc(day(text(note.header["dropped"])))}, with nothing in its place.</p>` : ""
}

function history(memory: Memory, note: Note): string {
  if (note.history.length === 0) return ""
  const count = note.history.length
  return `<details class="history"><summary>History <span class="count">${count}</span></summary><dl>${note.history
    .map((entry) => `<dt>Until ${esc(day(entry.date))}</dt><dd>${markdown(memory, note, entry.text)}</dd>`)
    .join("")}</dl></details>`
}

function noteLink(memory: Memory, name: string): string {
  const note = memory.notes.get(name)
  return note ? `<a href="${hrefOf(note)}">${inline(note.title)}</a>` : `<span class="broken">${esc(name)}</span>`
}

function codeLink(file: string): string {
  return `<a href="${CODE}/blob/main/${esc(file)}"><code>${esc(file)}</code></a>`
}

function bare(entries: string[]): string {
  return entries.length > 0 ? `<ul class="bare">${entries.map((entry) => `<li>${entry}</li>`).join("")}</ul>` : ""
}

function hrefOf(note: Note): string {
  return `/${note.isPart ? "part" : "note"}/${note.name}`
}

function partName(memory: Memory, name: string): string {
  const part = memory.parts.get(name)
  return part ? shown(part) : name
}

/** A part as people call it. */
function shown(part: Note): string {
  return text(part.header["name"]) || part.name
}

function day(date: string): string {
  return new Date(`${date}T00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}

function slug(kind: string): string {
  return kind.replaceAll(" ", "-")
}

function esc(source: string): string {
  return source.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
}

function plain(source: string): string {
  return source.replaceAll("`", "")
}

/** A title's only markup is `code`. */
function inline(source: string): string {
  return esc(source).replace(/`([^`]+)`/g, "<code>$1</code>")
}

interface Token {
  type: string
  href?: string
  title?: string | null
}

/** A note's text as a page shows it: its links lead to pages here, and any HTML in it shows as text. */
function markdown(memory: Memory, note: Note, source: string): string {
  const marked = new Marked({
    gfm: true,
    renderer: { html: ({ text: raw }: { text: string }) => esc(raw) },
    walkTokens: (token: Token) => {
      if (token.type !== "link" || !token.href) return
      if (/^https?:/.test(token.href) || token.href.startsWith("#")) return
      if (/^[a-z]+:/i.test(token.href)) {
        token.href = "#"
        return
      }
      const to = memory.at(path.posix.normalize(path.posix.join(path.posix.dirname(note.file), token.href.split("#")[0] ?? "")))
      token.title = to ? plain(to.title) : "This note doesn't exist"
      token.href = to ? hrefOf(to) : "#"
    },
  })
  return `<div class="text">${marked.parse(source)}</div>`
}
