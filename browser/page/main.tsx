import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "./style.css"

import { createRoot } from "react-dom/client"

import { App } from "./app.tsx"

createRoot(document.getElementById("root") as HTMLElement).render(<App />)
