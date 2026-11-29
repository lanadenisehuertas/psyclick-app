'use client'

import { motion, useTransform } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { TASK_MEAN, WARMUP_MEAN } from '@/lib/session-sample'
import TimingStrip from './timing-strip'
import { ChapterControls, useChapter } from './use-chapter'

const RECORDS = ['How long each key is held', 'The time between keys', 'Pauses and corrections', 'Cursor speed, jerk and path']
const NEVER = ['What the words mean', 'The screen or other apps', 'Microphone or camera']
const COPY = [
  ['Start with one person\u2019s rhythm.', 'A short typing and mouse warm-up establishes this person\u2019s usual timing on this computer.'],
  ['See where the rhythm shifts.', 'The guided task introduces a longer gap. Both traces use the same elapsed-time scale, so the difference is visible.'],
  ['A pause worth reviewing.', 'The clinician can revisit this moment alongside the task and the client\u2019s account. The full assessment informs the flag.'],
]

export default function Baseline() {
  const chapter = useChapter()
  const rx = useTransform(chapter.progress, [0, 0.8, 1], [40, 4, 4])
  const rz = useTransform(chapter.progress, [0, 0.8, 1], [-17, -1, -1])
  const topY = useTransform(chapter.progress, [0, 0.8, 1], [-24, -120, -120])
  const bottomY = useTransform(chapter.progress, [0, 0.8, 1], [15, 120, 120])
  const bottomX = useTransform(chapter.progress, [0, 0.8, 1], [28, 0, 0])
  const taskOpacity = useTransform(chapter.progress, [0, 0.18, 0.4, 1], [0, 0, 1, 1])
  const resultOpacity = useTransform(chapter.progress, [0.48, 0.72], [0, 1])
  const up = Math.round(((TASK_MEAN - WARMUP_MEAN) / WARMUP_MEAN) * 100)
  return (
    <>
      <section ref={chapter.ref} id="baseline" className="motion-chapter baseline-chapter" data-motion={chapter.enabled} aria-labelledby="baseline-h">
        <div className="chapter-pin">
          <div className="wrap chapter-layout">
            <div className="chapter-copy">
              <span className="chapter-kicker">The personal baseline</span>
              <h2 id="baseline-h">{chapter.enabled ? COPY[chapter.active][0] : 'Compared with the same person\u2019s warm-up.'}</h2>
              <p>{chapter.enabled ? COPY[chapter.active][1] : 'A warm-up establishes this person\u2019s usual timing. The guided task is compared against it on the same time scale.'}</p>
              <p className="chapter-sample">Illustrative example - the same session throughout</p>
              <motion.p className="baseline-result" style={chapter.enabled ? { opacity: resultOpacity } : undefined}><b>+{up}%</b> longer mean interval between keys in the task</motion.p>
            </div>
            <div className="depth-stage baseline-stage">
              <motion.div className="baseline-object" style={chapter.enabled ? { rotateX: rx, rotateZ: rz } : undefined}>
                <motion.div className="glass-panel warmup-panel" style={chapter.enabled ? { y: topY, z: -25 } : undefined}>
                  <div className="glass-title"><h3>Warm-up</h3><span>Mean interval {WARMUP_MEAN} ms</span></div>
                  <TimingStrip />
                </motion.div>
                <motion.div className="glass-panel task-panel" style={chapter.enabled ? { y: bottomY, x: bottomX, z: 40, opacity: taskOpacity } : undefined}>
                  <div className="glass-title"><h3>Guided task</h3><span>Mean interval {TASK_MEAN} ms</span></div>
                  <TimingStrip task />
                </motion.div>
              </motion.div>
            </div>
          </div>
          <div className="wrap"><ChapterControls labels={['Warm-up', 'Guided task', 'Comparison']} active={chapter.active} goTo={chapter.goTo} /></div>
        </div>
      </section>
      <div className="wrap baseline-privacy">
        <div className="bl-lists">
          <div>
            <p className="bl-kind">
              <Check size={18} aria-hidden="true" /> Recorded
            </p>
            <ul>
              {RECORDS.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="bl-kind never">
              <X size={18} aria-hidden="true" /> Never recorded
            </p>
            <ul>
              {NEVER.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
