// Serves the browser: the page through Vite, the notes as they are on disk, and word to every open
// page when one changes, so a note shows as an agent writes it.
//
// The page's own files are in client/, where no address can name one. Vite answers an address with the
// file of that name, so /items would give items.tsx to a browser that doesn't say it wants a page,
// and browsers only say so over https or on localhost.

import os from "node:os"
import path from "node:path"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { createServer, type Plugin } from "vite"

import { ROOT, sources } from "../src/load.ts"
import { parse } from "../src/notes.ts"
import { releases } from "../src/releases.ts"
import { colored } from "./colors.ts"

function notes(): Plugin {
  return {
    name: "notes",
    configureServer(server) {
      // Reading Dual Input's grammar takes a few seconds, so the first page needn't wait for it.
      void colored([])
      server.middlewares.use("/api/notes", async (_request, response) => {
        response.setHeader("content-type", "application/json; charset=utf-8")
        const files = sources()
        response.end(JSON.stringify({ files, colors: await colored(files), releases: releases(files.map(({ file, source }) => parse(file, source))) }))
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

export async function serve(port: number, lan = false): Promise<void> {
  const server = await createServer({
    root: import.meta.dirname,
    configFile: false,
    logLevel: "warn",
    // Only this PC can open it, unless it's asked to serve the local network too, such as for a phone.
    server: { host: lan ? "0.0.0.0" : "127.0.0.1", port, strictPort: true, fs: { allow: [ROOT] } },
    cacheDir: path.join(ROOT, "node_modules/.vite"),
    plugins: [react(), tailwindcss(), notes()],
  })
  await server.listen()
  console.log(`The project memory is on http://localhost:${port}`)
  if (!lan) return
  for (const found of Object.values(os.networkInterfaces()).flatMap((list) => list ?? [])) {
    if (found.family === "IPv4" && !found.internal && !found.address.startsWith("169.254.")) console.log(`and on the local network, on http://${found.address}:${port}`)
  }
}
