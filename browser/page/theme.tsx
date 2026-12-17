// Light, dark, or as the system has it, kept on this device. Every color is a `light-dark()` pair, so
// the page's `color-scheme` is all that changes. index.html sets it once before the page draws, so a
// page in the other theme never flashes.

import { type LucideIcon, Monitor, Moon, Sun } from "lucide-react"
import { useState } from "react"

const THEMES: [string, string, LucideIcon][] = [
  ["light", "Light", Sun],
  ["dark", "Dark", Moon],
  ["system", "As your system", Monitor],
]

export function ThemeSwitch() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") ?? "system")
  const pick = (to: string) => {
    setTheme(to)
    if (to === "system") localStorage.removeItem("theme")
    else localStorage.setItem("theme", to)
    document.documentElement.style.colorScheme = to === "system" ? "" : to
  }
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-full border border-border p-[3px]">
      {THEMES.map(([name, label, Icon]) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={theme === name}
          aria-label={label}
          title={label}
          onClick={() => pick(name)}
          className={`grid size-7 place-items-center rounded-full ${theme === name ? "bg-selected text-foreground" : "text-faint hover:text-foreground"}`}
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  )
}