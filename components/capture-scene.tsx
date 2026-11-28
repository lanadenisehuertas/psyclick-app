'use client'

import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ANSWER, CURSOR_D, CURSOR_STOPS, DWELL, FLIGHT, PAUSE_INDEX, PROMPT, keyX } from '@/lib/session-sample'

/*
 * Capture a response. One illustrative answer, held on screen while scroll
 * walks through it: the typed line resolves into timing marks (each letter
 * drops a line to the moment its key landed), the scene holds at the long
 * gap, then separates key hold from the interval between keys, then adds
 * cursor movement as a second signal. Scrolling back rebuilds each state.
 */

const W = 600
const BASE = 236 // key lane baseline
const TEXT_Y = 64
const CHAR_W = 15.6 // mono at 26px
const TEXT_X0 = W / 2 - (ANSWER.length * CHAR_W) / 2
const KX = keyX(W, 28)
const MARK = (i: number) => DWELL[i] * 0.95
const F = PAUSE_INDEX

// cursor lane: the 900-wide sample path, scaled into a lane under the keys
const CURSOR_T = `translate(14 270) scale(${(W - 28) / 900} 0.62)`

const SESSION = ['Consent', 'Keyboard warm-up', 'Mouse warm-up', 'PHQ-9', 'GAD-7', '12 written prompts']

const BEATS = [
  {
    k: 'Each key becomes a mark',
    t: 'The answer is typed as usual. PsyClick keeps the moment each key goes down and comes up, so the sentence spreads out by time instead of by letter.',
  },
  {
    k: 'A gap before “fine”',
    t: '0.90 s passed between the space and the “f”. The other intervals in this answer sit between 0.10 and 0.19 s.',
  },
  {
    k: 'Hold time and interval',
    t: 'Two separate measures. Hold time is how long a key stays down: the height of a mark. The interval is the time from one key to the next: the space between marks.',
  },
  {
    k: 'Cursor movement',
    t: 'The second signal. While the client answers PHQ-9 and GAD-7, PsyClick records cursor speed, jerk, path entropy and where the cursor rests.',
  },
  {
    k: 'One pause is not a finding',
    t: 'PsyClick analyses timing and movement across the whole session, against this client’s own warm-up. A single gap never reaches the report on its own.',
  },
]
// scroll positions where each beat starts
const AT = [0, 0.24, 0.44, 0.62, 0.8]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

export default function CaptureScene() {
  const ref = useRef<HTMLDivElement>(null)
  // read after mount so server and client render the same first frame
  const prefersReduced = useReducedMotion()
  const [reduce, setReduce] = useState(false)
  useEffect(() => setReduce(!!prefersReduced), [prefersReduced])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [p, setP] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const r = Math.round(v * 400) / 400
    setP((o) => (o === r ? o : r))
  })
  const q = reduce ? 1 : p

  // typing runs up to the gap, holds there, then finishes the word
  const typed =
    q < 0.24 ? Math.floor(span(q, 0.03, 0.2) * F) : q < 0.34 ? F : F + Math.ceil(span(q, 0.34, 0.4) * (ANSWER.length - F))
  const gapOn = q >= 0.2
  const gapGrow = span(q, 0.2, 0.3)
  const lettersFade = 1 - span(q, 0.44, 0.52) * 0.55
  const linksO = 1 - span(q, 0.4, 0.48)
  const brackets = span(q, 0.46, 0.54)
  const cursor = span(q, 0.62, 0.76)
  const beat = AT.reduce((b, a, i) => (q >= a ? i : b), 0)

  return (
    <section id="capture" className="cx" aria-labelledby="cx-title">
      <div ref={ref} className="cx-pin">
        <div className="cx-stick">
          <div className="cx-copy">
            <h2 id="cx-title">
              One answer, <span className="gt">key by key.</span>
            </h2>
            <ol className="cx-session" aria-label="Where this answer sits in the session">
              {SESSION.map((s, i) => (
                <li key={s} className={i === SESSION.length - 1 ? 'on' : i < 3 ? 'base' : ''}>
                  {s}
                </li>
              ))}
            </ol>
            <ol className="cx-beats">
              {BEATS.map((b, i) => (
                <li key={b.k} className={reduce || i === beat ? 'on' : i < beat ? 'past' : ''} aria-current={i === beat ? 'step' : undefined}>
                  <strong>{b.k}</strong>
                  <p>{b.t}</p>
                </li>
              ))}
            </ol>
            <a className="cx-next" href="#algorithm">
              See how the session is computed <ArrowRight size={15} />
            </a>
          </div>

          <figure className="cx-panel">
            <figcaption className="cx-prompt">
              <span className="mono">
                {PROMPT.level} · {PROMPT.kind}
              </span>
              “{PROMPT.text}”
              <small className="mono">Illustrative session · client C-002</small>
            </figcaption>
            <svg viewBox={`0 0 ${W} 400`} className="cx-svg" role="img" aria-label="The answer “It worked out fine.” as timing marks: a 0.90 second gap before “fine”, then a cursor path with two stops.">
              {/* the typed line, letter by letter */}
              <g className="cx-text" style={{ opacity: lettersFade }}>
                {ANSWER.split('').map((ch, i) => (
                  <text key={i} x={TEXT_X0 + i * CHAR_W + CHAR_W / 2} y={TEXT_Y} className={`mono${i < typed ? ' on' : ''}${i === F ? ' amber' : ''}`}>
                    {ch === ' ' ? ' ' : ch}
                  </text>
                ))}
                <rect className="cx-caret" x={TEXT_X0 + typed * CHAR_W + 1} y={TEXT_Y - 24} width="2" height="30" style={{ opacity: typed < ANSWER.length ? 1 : 0 }} />
              </g>

              {/* each letter drops a line to the moment its key landed */}
              <g className="cx-links" style={{ opacity: linksO }}>
                {KX.map((x, i) =>
                  i < typed ? <line key={i} x1={TEXT_X0 + i * CHAR_W + CHAR_W / 2} y1={TEXT_Y + 12} x2={x} y2={BASE - MARK(i) - 6} /> : null,
                )}
              </g>

              {/* the gap */}
              <g className="cx-gap" style={{ opacity: gapOn ? 1 : 0 }}>
                <rect
                  x={KX[F - 1] + 6}
                  y={BASE - 128}
                  width={Math.max(0, (KX[F] - KX[F - 1] - 12) * (reduce ? 1 : gapGrow))}
                  height={128}
                  rx="8"
                />
                <text x={(KX[F - 1] + KX[F]) / 2} y={BASE - 136} className="mono" style={{ opacity: gapGrow > 0.6 || reduce ? 1 : 0 }}>
                  0.90 s
                </text>
              </g>

              {/* key lane */}
              <text x="14" y={BASE + 24} className="cx-lane mono">
                Keys
              </text>
              <line className="cx-base" x1="14" x2={W - 14} y1={BASE} y2={BASE} />
              {KX.map((x, i) => (
                <line
                  key={i}
                  className={`cx-mark${i < typed ? ' on' : ''}${i === F ? ' amber' : ''}`}
                  x1={x}
                  x2={x}
                  y1={BASE}
                  y2={BASE - MARK(i)}
                />
              ))}

              {/* hold time vs interval, on the "f" */}
              <g className="cx-brackets" style={{ opacity: reduce ? 1 : brackets }}>
                <path d={`M${KX[F] - 5},${BASE} h-4 V${BASE - MARK(F)} h4`} />
                <text x={KX[F] - 14} y={BASE - 40} className="mono" textAnchor="end">
                  held {DWELL[F]} ms
                </text>
                <path d={`M${KX[F - 1]},${BASE + 10} v5 H${KX[F]} v-5`} />
                <text x={(KX[F - 1] + KX[F]) / 2} y={BASE + 34} className="mono">
                  interval {FLIGHT[F]} ms
                </text>
              </g>

              {/* cursor lane */}
              <g className="cx-cursor" style={{ opacity: reduce || cursor > 0 ? 1 : 0 }}>
                <text x="14" y="392" className="cx-lane mono">
                  Cursor · during PHQ-9 and GAD-7
                </text>
                <g transform={CURSOR_T}>
                  <motion.path d={CURSOR_D} style={{ pathLength: reduce ? 1 : cursor }} vectorEffect="non-scaling-stroke" />
                  {CURSOR_STOPS.map(([cx, cy], i) => (
                    <circle
                      key={cx}
                      cx={cx}
                      cy={cy}
                      r="9"
                      vectorEffect="non-scaling-stroke"
                      style={{ opacity: reduce || cursor > (i ? 0.7 : 0.45) ? 1 : 0 }}
                    />
                  ))}
                </g>
              </g>
            </svg>
          </figure>
        </div>
      </div>
    </section>
  )
}
