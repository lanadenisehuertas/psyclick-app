'use client'

import { ShieldAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import ReportLayers from './report-layers'

import { MONITOR } from '@/components/device-meta'
import { TASK_T, PAUSE_INDEX, keyX } from '@/lib/session-sample'

/*
 * The Assessment report for the same illustrative session (client C-002), on
 * the Blender studio monitor. Values match the rest of the page: T² 69.7
 * against the healthy 95th percentile of 59.1, PHQ-9 6, GAD-7 4, the 0.90 s
 * gap before "fine".
 */

const DW = 1040
const DH = Math.round(DW * ((MONITOR.screen.h * MONITOR.h) / (MONITOR.screen.w * MONITOR.w)))
const TX = keyX(420, 6)

const FLAGS = [
  { label: 'No concerns', tone: 'clear', next: 'Continue usual care.' },
  { label: 'Follow up', tone: 'follow', next: 'Check in within 48 to 72 hours.' },
  { label: 'Review now', tone: 'review', next: 'Go through the report in this visit.' },
  { label: 'Repeat session', tone: 'repeat', next: 'Too little clean data. Run it again.' },
]

function ReportWindow() {
  return (
    <div className="rw">
      <div className="rw-bar">
        <img src="/psyclick-icon.webp" alt="" width={18} height={18} />
        <b>PsyClick</b>
        <span>Clients</span>
        <span className="on">Assessment report</span>
        <span>Audit log</span>
        <em>Illustrative data</em>
      </div>
      <div className="rw-body">
        <div className="rw-top">
          <div>
            <small>Client C-002 · emotional response task, 12 prompts</small>
            <h4>Assessment report</h4>
          </div>
          <span className="rw-flag">Follow up · slowed responses</span>
        </div>
        <div className="rw-grid">
          <div className="rw-card rw-score">
            <small>Change from baseline (T²)</small>
            <p>
              69.7 <span>healthy 95th percentile 59.1</span>
            </p>
            <div className="rw-meter" aria-hidden="true">
              <i style={{ width: '69.7%' }} />
              <b style={{ left: '59.1%' }} />
            </div>
          </div>
          <div className="rw-card">
            <small>Depression · PHQ-9</small>
            <p>
              6 <span>/ 27 · mild</span>
            </p>
          </div>
          <div className="rw-card">
            <small>Anxiety · GAD-7</small>
            <p>
              4 <span>/ 21 · minimal</span>
            </p>
          </div>
        </div>
        <div className="rw-grid rw-grid-2">
          <div className="rw-card">
            <small>What stood out</small>
            <ul>
              <li className="amber">Typing slowed more than in 95% of healthy adults</li>
              <li>0.90 s gap before “fine”, prompt 9</li>
              <li>Cursor rested on “hard?” for 3.4 s</li>
            </ul>
          </div>
          <div className="rw-card">
            <small>Prompt 9 · “Describe a decision you doubted.”</small>
            <svg viewBox="0 0 420 70" aria-hidden="true">
              <line className="base" x1="0" x2="420" y1="62" y2="62" />
              <rect className="gap" x={TX[PAUSE_INDEX - 1] + 4} y="8" width={TX[PAUSE_INDEX] - TX[PAUSE_INDEX - 1] - 8} height="54" rx="4" />
              {TASK_T.map((_, i) => (
                <line key={i} className={i === PAUSE_INDEX ? 'amber' : ''} x1={TX[i]} x2={TX[i]} y1="62" y2={i === PAUSE_INDEX ? 8 : 26 + ((i * 7) % 11)} />
              ))}
            </svg>
            <p className="rw-note">Read as slowing, not agitation</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Report() {
  const screen = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  useEffect(() => {
    const el = screen.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const s = MONITOR.screen
  return (
    <>
    <ReportLayers />
      <section id="report-detail" className="section report-detail" aria-labelledby="report-h">
        <div className="wrap report-grid">
          <div className="report-text">
            <h2 id="report-h">A report the clinician can trace.</h2>
            <p>
              Each flag says what changed, against whom and in which prompt, beside the PHQ-9 and GAD-7 scores. The
              clinician decides what happens next.
            </p>
            <ol className="flags" aria-label="The four results and the next step for each">
              {FLAGS.map((f) => (
                <li key={f.label} className={f.tone}>
                  <span className="pill">{f.label}</span>
                  <span>{f.next}</span>
                </li>
              ))}
            </ol>
            <p className="harm">
              <ShieldAlert size={18} aria-hidden="true" />
              A self-harm answer on PHQ-9 is listed first on every report, whatever the result.
            </p>
          </div>
          <div
            className="monitor"
            role="img"
            aria-label="Illustrative PsyClick Assessment report for client C-002 on a monitor: Follow up, slowed responses. T² 69.7 against a healthy 95th percentile of 59.1; PHQ-9 6, mild; GAD-7 4, minimal."
          >
            <img src={MONITOR.src} alt="" width={MONITOR.w} height={MONITOR.h} loading="lazy" />
            <div ref={screen} className="monitor-screen" style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}>
              <div className="monitor-display" style={{ width: DW, height: DH, transform: `scale(${scale})` }}>
                <ReportWindow />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
