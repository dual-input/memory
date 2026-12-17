// A button that opens a short list to pick from.

import { Check, EyeOff, type LucideIcon } from "lucide-react"
import { type ReactNode, useState } from "react"

import { OUTLINE } from "./kit.tsx"

export function Menu({ icon: Icon, label, on, right, children }: { icon: LucideIcon; label: ReactNode; on?: boolean; right?: boolean; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        event.stopPropagation()
        close()
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${OUTLINE} ${on ? "!text-foreground" : ""}`}
      >
        <Icon className="size-4" strokeWidth={1.75} />
        {label}
      </button>
      {open && (
        <>
          <button type="button" tabIndex={-1} aria-label="Close" className="fixed inset-0 z-20 cursor-default" onClick={close} />
          <div role="menu" className={`card pop-in absolute top-full z-30 ${right ? "right-0 origin-top-right" : "left-0 origin-top-left"} mt-1.5 max-h-[80vh] w-64 overflow-y-auto p-1.5 shadow-xl`}>
            {children(close)}
          </div>
        </>
      )}
    </div>
  )
}

/** An option to pick. With `hidden`, it's one whose items are left out, as a filter can be told to. */
export function Option({ icon: Icon, color, name, says, count, on, hidden, many, onClick }: { icon?: LucideIcon; color?: string; name: string; says?: string; count?: number; on: boolean; hidden?: boolean; many?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role={many ? "menuitemcheckbox" : "menuitemradio"}
      aria-checked={on}
      title={says}
      onClick={onClick}
      className="flex h-8 w-full items-center gap-2.5 rounded-2xl px-2 text-left text-[13px] hover:bg-hover"
    >
      {Icon && <Icon className={`size-4 shrink-0 ${color ?? "text-faint"}`} strokeWidth={1.75} />}
      <span className={`min-w-0 flex-1 truncate ${hidden ? "text-faint line-through" : ""}`}>{name}</span>
      {on && <Check className="size-3.5 text-primary" strokeWidth={2.25} />}
      {hidden && <EyeOff aria-label="Hidden" className="size-3.5 text-faint" strokeWidth={2} />}
      {count !== undefined && <span className="w-5 text-right text-xs tabular-nums text-faint">{count}</span>}
    </button>
  )
}
