// What makes these pages look and move like Dual Input's own apps: the card, the buttons, and the motion of
// its kit (src/packages/ui in its repository), drawn again here, since the kit is built for the sim's
// browser and these pages run in a real one. The switch is the memory's own: an outline, with the picked choice marked as its sidebar marks a page.
//
// A press or a hover shows at once, and nothing waits on a movement: the new state is there from the
// first frame and only settles into place, within 200ms. style.css stops all of it for a reader whose
// system asks for less motion.

import type { LucideIcon } from "lucide-react"
import { type ReactNode, useId, useLayoutEffect, useRef, useState } from "react"

/** A surface with an edge, as each area of a page is. */
export const CARD = "card"

const BUTTON = "flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-4xl border px-3 text-[13px] font-medium active:translate-y-px"
export const OUTLINE = `${BUTTON} border-border text-muted hover:bg-hover hover:text-foreground aria-expanded:bg-secondary aria-expanded:text-foreground`
export const SECONDARY = `${BUTTON} border-transparent bg-secondary text-foreground hover:bg-secondary-hover`

/** Whether the reader's system asks for less motion, for what a script moves. */
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches

const last = new Map<string, DOMRect>()

/**
 * The mark of what's picked in a row of choices. It's drawn inside the picked one, and when another is
 * picked, it slides there from where it was. `name` tells one row's mark from another's.
 */
export function Glide({ name, className }: { name: string; className: string }) {
  const here = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const mark = here.current
    if (!mark) return
    const from = last.get(name)
    const to = mark.getBoundingClientRect()
    // It sets off at once and is most of the way there in two frames, since a slow one trails behind the click.
    if (from?.width && to.width && !still()) {
      const inset = [from.top - to.top, to.right - from.right, to.bottom - from.bottom, from.left - to.left].map((side) => `${side}px`).join(" ")
      mark.animate([{ inset }, { inset: "0px" }], { duration: 140, easing: "cubic-bezier(0.1, 0.8, 0.2, 1)" })
    }
    return () => void last.set(name, mark.getBoundingClientRect())
  }, [name])
  return <span ref={here} aria-hidden className={`absolute inset-0 ${className}`} />
}

/**
 * What's faint in a picked choice, such as its count, takes on the mark's blue, so no gray sits inside it. The sidebar
 * marks the page you're on with it too.
 */
export const FAINT_PICKED = "[&_.text-faint]:text-[color-mix(in_oklab,var(--faint)_50%,var(--primary))]"

/** The corners of what's inside a switch's outline: the outline's, less its border and padding. */
const INSIDE = "rounded-[calc(var(--radius-3xl)-4px)]"

/**
 * A few choices side by side in one outline, as the outline buttons beside them have, so they read as one control. The
 * picked one is tinted as the sidebar marks the page you're on, and the tint slides to the next one picked. A choice
 * that's only an icon is named by `says`.
 *
 * Each choice takes a press across the outline's whole height, its border included, and the first and last out to its
 * ends, as a button does. What shows of a choice, its hover or its tint, sits 3px inside the outline and 1px from the
 * choice beside it. A picked choice shows no hover, and only its color eases, since a hover fading out under the tint
 * sliding in flashed brighter than either.
 */
export function Switch<T extends string>({ label, value, options, onChange, tight, className = "" }: { label: string; value: T; options: { name: T; words: ReactNode; says?: string }[]; onChange: (to: T) => void; tight?: boolean; className?: string }) {
  const id = useId()
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex h-8 shrink-0 items-stretch rounded-3xl border border-border ${className}`}>
      {options.map(({ name, words, says }, i) => {
        const picked = name === value
        const first = i === 0
        const last = i === options.length - 1
        const room = tight ? [first ? "pl-[11px]" : "pl-[9px]", last ? "pr-[11px]" : "pr-[9px]"] : [first ? "pl-[13px]" : "pl-[11px]", last ? "pr-[13px]" : "pr-[11px]"]
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={picked}
            aria-label={says}
            title={says}
            onClick={() => onChange(name)}
            className={`group/choice relative flex items-center whitespace-nowrap text-[13px] font-medium transition-[color] duration-150 before:absolute before:-inset-y-px ${first ? "before:-left-px" : "before:left-0"} ${last ? "before:-right-px" : "before:right-0"} ${room.join(" ")} ${picked ? `text-primary ${FAINT_PICKED}` : "text-muted hover:text-foreground"}`}
          >
            <span className={`absolute inset-y-[3px] ${first ? "left-[3px]" : "left-px"} ${last ? "right-[3px]" : "right-px"} ${INSIDE} ${picked ? "" : "group-hover/choice:bg-hover"}`}>
              {picked && <Glide name={id} className={`${INSIDE} bg-primary/10`} />}
            </span>
            <span className="relative flex items-center gap-1.5">{words}</span>
          </button>
        )
      })}
    </div>
  )
}

/** One area of a page: its name at the top, and what it holds. `at` is its place on the page, so areas arrive in order. */
export function Area({ icon: Icon, title, says, count, action, at = 0, className = "", children }: { icon?: LucideIcon; title: ReactNode; says?: string; count?: number; action?: ReactNode; at?: number; className?: string; children: ReactNode }) {
  return (
    <section style={arriving(at)} className={`rise flex min-h-0 flex-col ${CARD} ${className}`}>
      {/* Where the page scrolls past it, its name stays at the top while what it holds scrolls, and draws the card's top edge itself, corners and all, so it stays a card rather than a cut. Behind its corners is the page. */}
      <div className="sticky top-0 z-20 -mx-px -mt-px shrink-0 bg-background">
        <h2 title={says} className="flex h-[45px] items-center gap-2.5 rounded-t-[10.4px] border border-border border-b-hairline bg-surface px-4 text-[13px] font-medium">
          {Icon && <Icon className="size-4 text-faint" strokeWidth={1.75} />}
          {title}
          {count !== undefined && <Count value={count} />}
          {action && <span className="ml-auto font-normal">{action}</span>}
        </h2>
      </div>
      {children}
    </section>
  )
}

/** When the area `at` a place on the page settles, 20ms after the one before it, up to the fifth. */
export const arriving = (at: number) => ({ animationDelay: `${Math.min(at, 5) * 20}ms` })

/**
 * Areas side by side, as many as fit at `least` pixels each, every one whole. Each goes under the column
 * that's shortest so far, by `size`, about how many lines it has, so a wide monitor is filled evenly.
 */
export function Columns({ least, areas }: { least: number; areas: { key: string; size: number; area: (at: number) => ReactNode }[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(1)
  useLayoutEffect(() => {
    const measure = () => setFit(Math.max(1, Math.floor(((box.current?.clientWidth ?? 0) + 12) / (least + 12))))
    measure()
    const watch = new ResizeObserver(measure)
    if (box.current) watch.observe(box.current)
    return () => watch.disconnect()
  }, [least])
  const columns = Array.from({ length: Math.min(fit, areas.length) }, () => ({ size: 0, held: [] as ReactNode[] }))
  for (const [at, { key, size, area }] of areas.entries()) {
    const shortest = columns.reduce((best, column) => (column.size < best.size ? column : best))
    shortest.size += size + 3
    shortest.held.push(<div key={key}>{area(at)}</div>)
  }
  return (
    <div ref={box} className="flex items-start gap-3">
      {columns.map(({ held }, i) => (
        <div key={i} className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-3">
          {held}
        </div>
      ))}
    </div>
  )
}

/** A count that rolls as it changes, the way a counter's wheel turns. */
export function Count({ value, className = "" }: { value: number; className?: string }) {
  const before = useRef(value)
  const old = before.current
  useLayoutEffect(() => {
    before.current = value
  }, [value])
  // What it was stays in `old` for this render alone, so a later render for another reason rolls nothing.
  return (
    <span className={`relative inline-flex overflow-hidden font-normal tabular-nums text-faint ${className}`}>
      <span key={value} className={old === value ? "" : "roll-in"}>
        {value}
      </span>
      {old !== value && (
        <span key={`${old} before`} aria-hidden className="roll-out absolute inset-y-0 right-0">
          {old}
        </span>
      )}
    </span>
  )
}

/** A part that opens and shuts, easing to the height of what it holds. It cuts off what overflows only while it moves or is shut, so a mark can slide in from outside it. */
export function Room({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className={`grid transition-[grid-template-rows] duration-150 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
      <div inert={!open} className={`min-h-0 transition-opacity duration-150 ${open ? "opening opacity-100" : "overflow-hidden opacity-0"}`}>
        {children}
      </div>
    </div>
  )
}
