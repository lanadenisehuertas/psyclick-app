'use client'

import { Fragment } from 'react'
import { ANSWER, PROMPT } from '@/lib/session-sample'

/*
 * The PsyClick task window as it runs full screen on the clinic laptop. A client
 * answers a written prompt; the timing trace shows one long pause. The caller
 * decides how much is typed (the hero ties it to scroll).
 */

const SENTENCE = ANSWER
const PAUSE_AT = SENTENCE.indexOf('fine')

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

export const HERO_DEMO_LABEL =
  'Illustration: on a clinic laptop, a client types “It worked out fine.” into the PsyClick task window. PsyClick times each key; this answer has a 0.90 second pause before “fine”.'
