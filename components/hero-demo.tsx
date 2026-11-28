'use client'

import { useReducedMotion } from 'framer-motion'
import { Fragment, useEffect, useState } from 'react'
import { ANSWER, PROMPT } from '@/lib/session-sample'

/*
 * The PsyClick task window as it runs full screen on the clinic laptop, plus the
 * sample clinician report that sits beside the device. A client answers a written
 * prompt; the timing trace shows one long pause. Typing loops only while active;
 * reduced motion shows the finished line.
 */

const SENTENCE = ANSWER
const PAUSE_AT = SENTENCE.indexOf('fine')
const STEP_MS = 85
const PAUSE_MS = 900
const HOLD_MS = 2600

export function useTyping(active: boolean) {
  const reduce = useReducedMotion()
  const [typed, setTyped] = useState(0)
  useEffect(() => {
    if (reduce) {
      setTyped(SENTENCE.length)
      return
    }
    if (!active) return
    let n = 0
    let id = 0
    const tick = () => {
      if (n >= SENTENCE.length) {
        id = window.setTimeout(() => {
          n = 0
          setTyped(0)
          id = window.setTimeout(tick, 500)
        }, HOLD_MS)
        return
      }
      n += 1
      setTyped(n)
      id = window.setTimeout(tick, n === PAUSE_AT ? PAUSE_MS : STEP_MS + ((n * 37) % 50))
    }
    id = window.setTimeout(tick, 600)
    return () => clearTimeout(id)
  }, [active, reduce])
  return typed
}

export function HeroWindow({ typed }: { typed: number }) {
  const waiting = typed === PAUSE_AT
  const done = typed === SENTENCE.length
  return (
    <div className={`hd-window${done ? ' is-done' : ''}${waiting ? ' is-wait' : ''}`}>
      <div className="hd-bar">
        <img src="/psyclick-icon.webp" alt="" width={18} height={18} />
        <b>PsyClick</b>
        <span className="hd-bar-task">Emotional Response Task</span>
        <span className="hd-rec mono">
          <i /> timing only
        </span>
      </div>
      <div className="hd-body">
        <small className="mono">{PROMPT.level} · {PROMPT.kind}</small>
        <p className="hd-q">{PROMPT.text}</p>
        <div className="hd-input">
          {SENTENCE.slice(0, typed)}
          <span className="hd-caret" />
        </div>
        <div className="hd-spikes" aria-hidden="true">
          {SENTENCE.split('').map((c, i) => (
            <Fragment key={i}>
              {i === PAUSE_AT && (
                <span className={`hd-gap${typed >= PAUSE_AT ? ' on' : ''}`}>
                  <em className="mono">pause 0.90 s</em>
                </span>
              )}
              <i
                className={`${i < typed ? 'on' : ''}${i === PAUSE_AT ? ' amber' : ''}`}
                style={{ height: `${i === PAUSE_AT ? 92 : 38 + ((i * 53) % 46)}%` }}
              />
            </Fragment>
          ))}
        </div>
        <div className="hd-foot">
          <span className="hd-count mono">{typed} / 500</span>
          <span className="hd-next">Next</span>
        </div>
      </div>
    </div>
  )
}

export function HeroReport() {
  return (
    <div className="hd-card hd-report">
      <p className="hd-card-head">
        Clinician report <span className="hd-sample mono">Sample</span>
      </p>
      <div className="hd-row">
        <span>PHQ-9 self-report</span>
        <b>6 · mild</b>
      </div>
      <div className="hd-row">
        <span>Typing &amp; cursor vs. baseline</span>
        <b className="mono">1.18×</b>
      </div>
      <div className="hd-flag">
        <span className="flag-dot amber" /> Follow up · slowed responses
      </div>
    </div>
  )
}

export const HERO_DEMO_LABEL =
  'Illustration: a client types “It worked out fine.” in PsyClick on a laptop. PsyClick times each keystroke and cursor movement, notices a long pause, and flags Follow up even though the PHQ-9 score is mild.'
