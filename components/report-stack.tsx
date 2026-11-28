'use client'

import { ShieldCheck } from 'lucide-react'
import { TimeStrip } from '@/components/baseline-layers'
import { ChapterRail, useScrollChapter } from '@/components/scroll-chapter'
import { DWELL, PAUSE_INDEX, TASK_MEAN, TASK_T, WARMUP_DWELL, WARMUP_MEAN, WARMUP_T } from '@/lib/session-sample'

/*
 * The report, introduced as three sheets: the summary the clinician sees first,
 * the timing evidence behind it, and the session context it is read with.
 * Scroll fans the compact stack apart (--a), then turns it to face the reader
 * and lays the sheets out in reading order (--b). Phones get a simpler
 * sequence: each sheet comes to the front in turn. All values are the
 * illustrative C-002 session used on the rest of the page.
 */

const CHAPTERS = [
  {
    k: 'Flag',
    h: 'Unpack a follow-up flag.',
    t: 'The report opens with its result: Follow up, for client C-002. It gives the clinician a reason to look closer. It is not a diagnosis.',
  },
  {
    k: 'Signal',
    h: 'Trace the timing change.',
    t: 'Behind the summary sits the timing evidence: this answer against the same client’s warm-up, with the 0.90 s pause before “fine”.',
  },
  {
    k: 'Context',
    h: 'Bring the session back in.',
    t: 'The clinician reads the timing with PHQ-9, GAD-7 and the interview before deciding on a follow-up. A self-harm answer always shows first.',
  },
]

export default function ReportStack() {
  const { ref, stage, active, goTo } = useScrollChapter({
    stops: [0, 0.22, 0.56],
    reads: [0.08, 0.42, 0.9],
    vars: { '--a': [0.18, 0.52], '--b': [0.56, 0.84] },
  })

  return (
    <div ref={ref} className="rs-pin">
      <div className="rs-stick">
        <div className="rs-copy">
          <h2 className="rs-eyebrow mono">An illustrative session report</h2>
          <ol className="rs-chapters">
            {CHAPTERS.map((c, i) => (
              <li key={c.k} className={i === active ? 'on' : i < active ? 'past' : ''}>
                <h3>{c.h}</h3>
                <p>{c.t}</p>
              </li>
            ))}
          </ol>
        </div>

        <div ref={stage} className="rs-stage">
          <div className="rs-shadow" aria-hidden="true" />
          <div className="rs-stack">
            <article className="rs-sheet rs-front" aria-label="Session report summary">
              <p className="rs-kicker mono">Illustrative example · client C-002</p>
              <h4>Session report</h4>
              <span className="pd-pill follow">Follow up · slowed responses</span>
              <dl className="rs-rows">
                <div>
                  <dt>T² score</dt>
                  <dd className="mono">69.7</dd>
                </div>
                <div>
                  <dt>Healthy 95th percentile</dt>
                  <dd className="mono">59.1</dd>
                </div>
              </dl>
              <p className="rs-note">A reason to look closer. The clinician decides the follow-up.</p>
            </article>

            <article className="rs-sheet rs-ev" aria-label="Timing evidence">
              <p className="rs-kicker mono">Timing evidence</p>
              <div className="rs-strips">
                <div>
                  <span className="mono">Warm-up · {WARMUP_MEAN} ms</span>
                  <TimeStrip times={WARMUP_T} dwell={WARMUP_DWELL} axis={false} />
                </div>
                <div>
                  <span className="mono">Answer · {TASK_MEAN} ms</span>
                  <TimeStrip times={TASK_T} dwell={DWELL} gapAt={PAUSE_INDEX} axis={false} />
                </div>
              </div>
              <dl className="rs-rows">
                <div>
                  <dt>Mean interval vs warm-up</dt>
                  <dd className="mono">+38%</dd>
                </div>
                <div>
                  <dt>Longest gap, before “fine”</dt>
                  <dd className="mono amber">0.90 s</dd>
                </div>
              </dl>
            </article>

            <article className="rs-sheet rs-ctx" aria-label="Session context">
              <p className="rs-kicker mono">Session context</p>
              <p className="rs-first">
                <ShieldCheck size={15} aria-hidden="true" /> A self-harm answer is listed first on every report
              </p>
              <dl className="rs-rows">
                <div>
                  <dt>PHQ-9</dt>
                  <dd className="mono">6 / 27 · mild</dd>
                </div>
                <div>
                  <dt>GAD-7</dt>
                  <dd className="mono">4 / 21 · minimal</dd>
                </div>
                <div>
                  <dt>Interview</dt>
                  <dd>The clinician’s own</dd>
                </div>
              </dl>
            </article>
          </div>
        </div>

        <ChapterRail label="Report chapters" items={CHAPTERS.map((c) => c.k)} active={active} onGo={goTo} className="rs-rail" />
      </div>
    </div>
  )
}
