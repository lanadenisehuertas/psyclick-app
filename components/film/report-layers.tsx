'use client'

import { motion, useTransform } from 'framer-motion'
import TimingStrip from './timing-strip'
import { ChapterControls, useChapter } from './use-chapter'

const COPY = [
  ['Unpack a follow-up flag.', 'A summary gives the clinician a reason to look closer. The report brings the movement evidence and session context together.'],
  ['Trace the timing change.', 'The guided task contains a longer pause between keystrokes. Review it against the same person’s warm-up and the other measured features.'],
  ['Bring the session back in.', 'Read the movement pattern alongside PHQ-9, GAD-7 and the interview. The clinician decides what happens next.'],
]

export default function ReportLayers() {
  const chapter = useChapter()
  const rx = useTransform(chapter.progress, [0, 0.82, 1], [22, 3, 3])
  const ry = useTransform(chapter.progress, [0, 0.82, 1], [-20, 0, 0])
  const rz = useTransform(chapter.progress, [0, 0.82, 1], [-9, -1, -1])
  const evidenceY = useTransform(chapter.progress, [0, 0.2, 0.82, 1], [-12, -12, 145, 145])
  const evidenceX = useTransform(chapter.progress, [0, 0.2, 0.82, 1], [13, 13, -15, -15])
  const contextY = useTransform(chapter.progress, [0, 0.2, 0.82, 1], [-24, -24, 0, 0])
  const contextX = useTransform(chapter.progress, [0, 0.2, 0.82, 1], [26, 26, 35, 35])
  const summaryY = useTransform(chapter.progress, [0, 0.82, 1], [0, -155, -155])

  return (
    <section ref={chapter.ref} id="report" className="motion-chapter report-chapter" data-motion={chapter.enabled} aria-labelledby="report-motion-h">
      <div className="chapter-pin">
        <div className="wrap chapter-layout">
          <div className="chapter-copy">
            <span className="chapter-kicker">The clinician’s report</span>
            <h2 id="report-motion-h">{chapter.enabled ? COPY[chapter.active][0] : COPY[0][0]}</h2>
            <p>{COPY[chapter.enabled ? chapter.active : 2][1]}</p>
            <p className="chapter-sample">Illustrative data · client C-002</p>
            <a className="link" href="#report-detail">Explore the full report ↓</a>
          </div>
          <div className="depth-stage report-depth">
            <motion.div className="report-object" style={chapter.enabled ? { rotateX: rx, rotateY: ry, rotateZ: rz } : undefined}>
              <motion.div className="report-sheet summary-sheet" style={chapter.enabled ? { y: summaryY, z: 35 } : undefined}>
                <div className="sheet-heading"><h3>Session report</h3><span>Illustrative example</span></div>
                <span className="sheet-flag">Follow up · slowed responses</span>
                <p>Movement changes across the assessment need review.</p>
              </motion.div>              <motion.div className="report-sheet evidence-sheet" style={chapter.enabled ? { x: evidenceX, y: evidenceY, z: -12 } : undefined}>
                <div className="sheet-heading"><h3>Timing evidence</h3><span>Same time scale</span></div>
                <div className="sheet-trace"><span>Warm-up</span><TimingStrip /></div>
                <div className="sheet-trace"><span>Guided task</span><TimingStrip task /></div>
              </motion.div>
              <motion.div className="report-sheet context-sheet" style={chapter.enabled ? { x: contextX, y: contextY, z: -40 } : undefined}>
                <div className="sheet-heading"><h3>Session context</h3><span>Questionnaires</span></div>
                <div className="sheet-scores"><p><b>6 <small>/ 27</small></b>PHQ-9 · mild</p><p><b>4 <small>/ 21</small></b>GAD-7 · minimal</p></div>
                <p className="sheet-note">Review alongside the clinical interview.</p>
              </motion.div>

            </motion.div>
          </div>
        </div>
        <div className="wrap"><ChapterControls labels={['Flag', 'Timing evidence', 'Session context']} active={chapter.active} goTo={chapter.goTo} /></div>
      </div>
    </section>
  )
}
