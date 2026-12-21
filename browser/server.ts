// Serves the browser: the page through Vite, the notes as they are on disk, and word to every open
// page when one changes, so a note shows as an agent writes it. `site` makes a website of the same page,
// with the notes as they are when it's built, for memory.dualinput.app. It holds them as plain text too, for
// AI tools, what each change's commits did to the code, and what each of the memory's own commits did to the
// notes.
//
// The page's own files are in client/, where no address can name one. Vite answers an address with the
// file of that name, so /items would give items.tsx to a browser that doesn't say it wants a page,
// and browsers only say so over https or on localhost. So no file beside this one has a page's name
// either, or a phone on the local network gets its code at that page's address.

import os from "node:os"
import path from "node:path"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { build, createServer, type InlineConfig, type Plugin } from "vite"

import { ROOT, sources } from "../src/load.ts"
import { list, parse } from "../src/notes.ts"
import { releases } from "../src/releases.ts"
import { activity } from "./notes-history.ts"
import { colored } from "./colors.ts"
import { commit } from "./commits.ts"
import { plainText } from "./plain-text.ts"

/** What the page reads: the notes, the colors of their code, and the releases their changes went out in. */
async function everything(): Promise<string> {
  const files = sources()
  return JSON.stringify({ files, colors: await colored(files), releases: releases(files.map(({ file, source }) => parse(file, source))) })
}

const NOTES = "api/notes.json"
const COMMITS = "api/commits"
const ACTIVITY = "api/activity.json"

function notes(): Plugin {
  return {
    name: "notes",
    async generateBundle() {
      this.emitFile({ type: "asset", fileName: NOTES, source: await everything() })
      this.emitFile({ type: "asset", fileName: ACTIVITY, source: JSON.stringify(activity()) })
      for (const { file, source } of plainText(sources())) this.emitFile({ type: "asset", fileName: file, source })
      const hashes = new Set(sources().flatMap(({ file, source }) => list(parse(file, source).header["commits"])))
      for (const hash of hashes) {
        const found = await commit(hash)
        if (found) this.emitFile({ type: "asset", fileName: `${COMMITS}/${hash}.json`, source: JSON.stringify(found) })
      }
    },
    configureServer(server) {
      // Reading Dual Input's grammar takes a few seconds, so the first page needn't wait for it.
      void colored([])
      server.middlewares.use(`/${NOTES}`, async (_request, response) => {
        response.setHeader("content-type", "application/json; charset=utf-8")
        response.end(await everything())
      })
      server.middlewares.use(`/${COMMITS}/`, async (request, response) => {
        const found = await commit(/^\/([0-9a-f]+)\.json$/.exec(request.url ?? "")?.[1] ?? "")
        response.statusCode = found ? 200 : 404
        response.setHeader("content-type", "application/json; charset=utf-8")
        response.end(JSON.stringify(found ?? null))
      })
      // Read again after each commit, which changes no note on disk, so the page asks each time it opens.
      server.middlewares.use(`/${ACTIVITY}`, (_request, response) => {
        response.setHeader("content-type", "application/json; charset=utf-8")
        response.end(JSON.stringify(activity()))
      })
      const folders = ["notes", "parts"].map((folder) => path.join(ROOT, folder))
      server.watcher.add(folders)
      let soon: NodeJS.Timeout | undefined
      server.watcher.on("all", (_event, file) => {
        if (!folders.some((folder) => path.resolve(file).startsWith(folder))) return
        // An editor can touch a file more than once for one save.
        clearTimeout(soon)
        soon = setTimeout(() => server.ws.send({ type: "custom", event: "notes" }), 80)
      })
    },
  }
}

const page = (): InlineConfig => ({
  root: import.meta.dirname,
  configFile: false,
  logLevel: "warn",
  cacheDir: path.join(ROOT, "node_modules/.vite"),
  plugins: [react(), tailwindcss(), notes()],
})

export async function site(): Promise<void> {
  await build({ ...page(), build: { outDir: "out", emptyOutDir: true } })
  console.log("The website is in browser/out")
}

export async function serve(port: number, lan = false): Promise<void> {
  const server = await createServer({
    ...page(),
    // Only this PC can open it, unless it's asked to serve the local network too, such as for a phone.
    server: { host: lan ? "0.0.0.0" : "127.0.0.1", port, strictPort: true, fs: { allow: [ROOT] } },
  })
  await server.listen()
  console.log(`The project memory is on http://localhost:${port}`)
  if (!lan) return
  for (const found of Object.values(os.networkInterfaces()).flatMap((list) => list ?? [])) {
    if (found.family === "IPv4" && !found.internal && !found.address.startsWith("169.254.")) console.log(`and on the local network, on http://${found.address}:${port}`)
  }
}
