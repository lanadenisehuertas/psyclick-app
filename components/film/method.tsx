'use client'

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Activity, BarChart3, Brain, Database, HeartPulse, MousePointer2, ShieldCheck, Users } from 'lucide-react'
import { useRef, useState } from 'react'

import AlgoVisual from '@/components/algo-visual'
import { ALGORITHM_STEPS } from '@/lib/landing-data'

/*
 * The eight-step stepper from the previous page, kept as it was: a horizontal
 * row of icon steps on a progress line and one detail card. The section holds
 * while scrolling walks the steps; a click jumps to a step.
 */

const ICONS = [Activity, MousePointer2, BarChart3, Database, Brain, HeartPulse, ShieldCheck, Users]
const BUILT_ON: string[][] = [
  ['Key down / up', 'Mouse x, y', 'ms timestamps'],
  ['Weighted kernel', '0.1 · 0.2 · 0.4 · 0.2 · 0.1'],
  ['8-feature vector', 'Attention heatmap'],
  ['EWMA', 'λ = 0.2'],
  ['Hotelling T²', 'Shrinkage covariance', 'Harrell–Davis cut-offs'],
  ['Psychomotor Slowing Index', 'Psychomotor Agitation Index'],
  ['Fuzzy logic', 'Seven rules'],
  ['71 healthy adults', 'Percentile ranks'],
]
const PLAIN = [
  'Every key press and cursor move is logged with a timestamp.',
  'Shaky hand jitter is removed from the cursor path.',
  'Raw timing becomes eight measures, such as the time between keys.',
  'The warm-up typing becomes this client’s normal for today.',
  'All eight measures are checked together for an unusual shift.',
  'The shift is labelled as slowed down or sped up.',
  'Seven simple rules turn the results into one of four flags.',
  'Each measure is placed against 71 healthy adults.',
]
const EASE = [0.22, 1, 0.36, 1] as const

export default function Method() {
  const hold = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: hold, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const i = Math.min(7, Math.max(0, Math.floor(v * 8)))
    setActive((p) => (p === i ? p : i))
  })

  const goTo = (i: number) => {
    setActive(i)
    const el = hold.current
    if (!el || window.matchMedia('(max-width: 720px), (prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const y0 = r.top + window.scrollY
    const y1 = r.bottom + window.scrollY - window.innerHeight
    window.scrollTo({ top: y0 + ((i + 0.5) / 8) * (y1 - y0), behavior: 'smooth' })
  }

  const step = ALGORITHM_STEPS[active]
  const Icon = ICONS[active]
  return (
    <section id="method" className="method" aria-labelledby="method-h">
      <div ref={hold} className="method-hold">
        <div className="method-stick">
          <div className="wrap">
            <div className="head split">
              <h2 id="method-h">
                Eight steps <span className="dim">from keystroke to flag.</span>
              </h2>
              <p>Each step runs in order on the clinic computer. Scroll through them, or pick a step.</p>
            </div>
            <div className="algo-tl">
              <div className="algo-track" aria-hidden="true">
                <motion.i animate={{ scaleX: active / 7 }} transition={{ duration: 0.5, ease: EASE }} />
              </div>
              <ol className="algo-steps" aria-label="Algorithm steps">
                {ALGORITHM_STEPS.map((s, i) => {
                  const StepIcon = ICONS[i]
                  return (
                    <li key={s.num}>
                      <button
                        type="button"
                        aria-current={active === i ? 'step' : undefined}
                        className={active === i ? 'on' : i < active ? 'past' : ''}
                        onClick={() => goTo(i)}
                      >
                        <span className="algo-dot">
                          <StepIcon size={16} aria-hidden="true" />
                        </span>
                        <span className="algo-num">{s.num.padStart(2, '0')}</span>
                        <span className="algo-title">{s.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  className="algo-panel"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <div className="algo-side">
                    <span className="algo-icon">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span>Step {step.num} of 8</span>
                  </div>
                  <div className="algo-main">
                    <h3>{step.title}</h3>
                    <p className="algo-plain">
                      <b>In plain words:</b> {PLAIN[active]}
                    </p>
                    <AlgoVisual step={active} />
                    <details className="algo-more">
                      <summary>Technical detail</summary>
                      <p className="algo-sum">{step.summary}</p>
                      <p className="algo-detail">{step.detail}</p>
                      <div className="algo-chips">
                        <span>Built on</span>
                        {BUILT_ON[active].map((m) => (
                          <b key={m}>{m}</b>
                        ))}
                      </div>
                    </details>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
