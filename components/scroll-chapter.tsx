'use client'

import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useEffect, useRef, useState } from 'react'

/*
 * Shared plumbing for the pinned 3D chapters (baseline layers, report stack).
 *
 * One coordinate system per chapter: progress runs 0 to 1 while the tall track
 * scrolls past its sticky stage (start start to end end). Continuous values go
 * straight onto the stage as CSS custom properties every frame, eased and
 * clamped per range, and the stylesheet composes the 3D transforms from them;
 * React state changes only when the chapter changes. Before hydration the
 * properties are unset, so the stylesheet's defaults (the first frame) apply.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** prefers-reduced-motion, read after mount so the server and first client render agree */
export function useReduceAfterMount() {
  const prefers = useReducedMotion()
  const [reduce, setReduce] = useState(false)
  useEffect(() => setReduce(!!prefers), [prefers])
  return reduce
}

type Ranges = Record<string, readonly [number, number]>

export function useScrollChapter({ stops, reads, vars }: { stops: number[]; reads: number[]; vars: Ranges }) {
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const lenis = useLenis()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const apply = (p: number) => {
    const el = stage.current
    if (el) {
      for (const [name, [a, b]] of Object.entries(vars)) {
        el.style.setProperty(name, easeInOut(clamp01((p - a) / (b - a))).toFixed(4))
      }
    }
    const i = stops.reduce((acc, s, k) => (p >= s ? k : acc), 0)
    setActive((prev) => (prev === i ? prev : i))
  }
  useMotionValueEvent(scrollYProgress, 'change', apply)
  // a direct visit or reload mid-chapter paints the right state at once
  useEffect(() => {
    apply(scrollYProgress.get())
    // apply reads refs only; run once after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** scroll to the reading point of chapter i (the same coordinates the progress uses) */
  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const y = top + reads[i] * Math.max(0, el.offsetHeight - window.innerHeight)
    if (lenis) lenis.scrollTo(y, { duration: 1 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return { ref, stage, active, goTo, progress: scrollYProgress }
}

/** Compact chapter controls: a button per chapter, the current one marked. */
export function ChapterRail({
  label,
  items,
  active,
  onGo,
  className = '',
}: {
  label: string
  items: string[]
  active: number
  onGo: (i: number) => void
  className?: string
}) {
  return (
    <nav className={`chr ${className}`} aria-label={label}>
      <ol>
        {items.map((t, i) => (
          <li key={t}>
            <button type="button" aria-current={i === active ? 'step' : undefined} onClick={() => onGo(i)}>
              <span className="mono">0{i + 1}</span>
              {t}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
