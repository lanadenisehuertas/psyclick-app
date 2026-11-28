'use client'

import { ChapterRail, useScrollChapter } from '@/components/scroll-chapter'
import { DWELL, PAUSE_INDEX, TASK_MEAN, TASK_T, WARMUP_DWELL, WARMUP_MEAN, WARMUP_T } from '@/lib/session-sample'

/*
 * The personal baseline, as two glass layers on one perspective stage: the
 * client's keyboard warm-up and the guided answer, both drawn on the same time
 * scale (horizontal position is elapsed time, so a wider gap is a longer
 * interval). Scroll separates the layers, turns them to face the reader and
 * lines the strips up, warm-up above task; then the 0.90 s pause is marked.
 * Progress values are written as CSS properties (--a separate, --b align,
 * --c annotate); the stylesheet composes the transforms from them.
 */

export const SCALE_MS = 3100
const W = 520
const B = 56
const X = (t: number) => 8 + (t / SCALE_MS) * (W - 16)
const pct = (t: number) => (X(t) / W) * 100

/** One timing strip: a mark per key at the moment it went down, its height the hold time. */
export function TimeStrip({
  times,
  dwell,
  gapAt,
  note,
  axis = true,
}: {
  times: number[]
  dwell: number[]
  gapAt?: number
  note?: { i: number; label: string }
  axis?: boolean
}) {
  return (
    <div className="ts">
      <div className="ts-draw">
        <svg viewBox={`0 0 ${W} 70`} aria-hidden="true">
          {gapAt != null && (
            <rect className="ts-band" x={X(times[gapAt - 1]) + 3} y={2} width={X(times[gapAt]) - X(times[gapAt - 1]) - 6} height={B - 2} rx={5} />
          )}
          <line className="ts-base" x1={8} x2={W - 8} y1={B} y2={B} />
          {[0, 1000, 2000, 3000].map((t) => (
            <line key={t} className="ts-tick" x1={X(t)} x2={X(t)} y1={B} y2={B + 5} />
          ))}
          {times.map((t, i) => (
            <line key={i} className={`ts-mark${i === gapAt ? ' amber' : ''}`} x1={X(t)} x2={X(t)} y1={B} y2={B - dwell[i] * 0.42} />
          ))}
          {note && <path className="ts-bracket" d={`M${X(times[note.i - 1])},${B + 9} v4 H${X(times[note.i])} v-4`} />}
        </svg>
      </div>
      {note && (
        <span className="ts-note mono" style={{ left: `${pct((times[note.i - 1] + times[note.i]) / 2)}%` }}>
          {note.label}
        </span>
      )}
      {axis && (
        <div className="ts-axis mono" aria-hidden="true">
          {[0, 1, 2, 3].map((s) => (
            <span key={s} style={{ left: `${pct(s * 1000)}%` }}>
              {s} s
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const CHAPTERS = [
  {
    k: 'Warm-up',
    h: 'Start with one person’s rhythm.',
    t: 'Before the prompts, about two minutes of copying neutral text records how this client usually types on this computer. Here the gaps between keys stay between 0.11 and 0.13 s.',
  },
  {
    k: 'Guided task',
    h: 'See where the rhythm shifts.',
    t: 'The written answer goes on the same time scale. Most intervals stay close to the warm-up. One runs to 0.90 s, before “fine”.',
  },
  {
    k: 'Comparison',
    h: 'A pause worth reviewing.',
    t: 'A single gap does not set a flag. PsyClick compares the whole session with this warm-up, and the clinician reads the result with the questionnaires and the interview.',
  },
]

export default function BaselineLayers() {
  const { ref, stage, active, goTo } = useScrollChapter({
    stops: [0, 0.2, 0.52],
    reads: [0.08, 0.4, 0.88],
    vars: { '--a': [0.14, 0.46], '--b': [0.48, 0.8], '--c': [0.7, 0.84] },
  })

  return (
    <section id="baseline" className="bl" aria-labelledby="bl-title">
      <div ref={ref} className="bl-pin">
        <div className="bl-stick">
          <div className="bl-copy">
            <h2 id="bl-title" className="bl-eyebrow mono">
              The personal baseline
            </h2>
            <ol className="bl-chapters">
              {CHAPTERS.map((c, i) => (
                <li key={c.k} className={i === active ? 'on' : i < active ? 'past' : ''}>
                  <h3>{c.h}</h3>
                  <p>{c.t}</p>
                </li>
              ))}
            </ol>
          </div>

          <div ref={stage} className="bl-stage">
            <div className="bl-shadow" aria-hidden="true" />
            <div className="bl-stack">
              <figure className="bl-plate bl-warm">
                <figcaption className="bl-head">
                  <span className="bl-kicker mono">Illustrative example · copying neutral text</span>
                  <strong>Warm-up</strong>
                  <span className="bl-meta mono">mean interval {WARMUP_MEAN} ms</span>
                </figcaption>
                <TimeStrip times={WARMUP_T} dwell={WARMUP_DWELL} note={{ i: 4, label: 'usual gap 0.13 s' }} />
              </figure>
              <figure className="bl-plate bl-task">
                <figcaption className="bl-head">
                  <span className="bl-kicker mono">Illustrative example · “It worked out fine.”</span>
                  <strong>Guided task</strong>
                  <span className="bl-meta mono">mean interval {TASK_MEAN} ms</span>
                </figcaption>
                <TimeStrip times={TASK_T} dwell={DWELL} gapAt={PAUSE_INDEX} note={{ i: PAUSE_INDEX, label: '0.90 s before “fine”' }} />
              </figure>
            </div>
          </div>

          <ChapterRail label="Personal baseline chapters" items={CHAPTERS.map((c) => c.k)} active={active} onGo={goTo} className="bl-rail" />
        </div>
      </div>
    </section>
  )
}
