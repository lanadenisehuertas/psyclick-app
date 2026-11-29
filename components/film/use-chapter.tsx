'use client'

import { useMotionValue, useMotionValueEvent, useScroll } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useEffect, useRef, useState } from 'react'

const QUERY = '(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'

/** One scroll coordinate system for the stage, its copy, and its controls. */
export function useChapter() {
  const ref = useRef<HTMLElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [active, setActive] = useState(2)
  const progress = useMotionValue(1)
  const lenis = useLenis()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 72px', 'end end'] })

  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const update = () => setEnabled(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const value = enabled ? scrollYProgress.get() : 1
    progress.set(value)
    setActive(Math.min(2, Math.floor(value * 3)))
  }, [enabled, progress, scrollYProgress])

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (!enabled) return
    progress.set(value)
    setActive((previous) => {
      const next = Math.min(2, Math.floor(value * 3))
      return previous === next ? previous : next
    })
  })

  const goTo = (index: number) => {
    if (!enabled || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const start = rect.top + window.scrollY - 72
    const distance = Math.max(0, rect.height - window.innerHeight + 72)
    const y = start + [0.08, 0.52, 0.9][index] * distance
    if (lenis) lenis.scrollTo(y, { duration: 0.65 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return { ref, enabled, active, progress, goTo }
}

export function ChapterControls({ labels, active, goTo }: { labels: string[]; active: number; goTo: (index: number) => void }) {
  return (
    <nav className="chapter-controls" aria-label="Scene chapters">
      <span className="chapter-hint" aria-hidden="true">↓ Scroll to explore</span>
      {labels.map((label, index) => (
        <button key={label} type="button" aria-current={index === active ? 'step' : undefined} onClick={() => goTo(index)}>
          <span aria-hidden="true">0{index + 1}</span> {label}
        </button>
      ))}
    </nav>
  )
}
