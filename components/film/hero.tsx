'use client'

import { motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { Download, ArrowDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { LAPTOP } from '@/components/device-meta'
import { INSTALLER } from '@/lib/installer'
import { ANSWER, TASK_T } from '@/lib/session-sample'
import TaskScreen from './task-screen'
import { loadOrder, useFrames } from './frames'
import { ChapterControls, useChapter } from './use-chapter'

const LAST = LAPTOP.frames - 1
const src = (i: number) => `/art/laptop/f${String(i).padStart(3, '0')}.webp`
const ORDER = loadOrder(LAPTOP.frames, [0, LAST, 30, 45, 15])
const STILL_ORDER = [LAST, 0]
const DISPLAY_W = 800
const COPY = [
  ['One desk. One session.', 'With consent, PsyClick records keyboard and mouse timing during a supervised 10-15 minute session.'],
  ['Start with the person\u2019s usual rhythm.', 'A short warm-up establishes a personal baseline. Then the client moves on to the guided tasks.'],
  ['Then follow the guided prompts.', 'While the client answers, PsyClick measures movement changes for the clinician to review alongside PHQ-9, GAD-7 and the interview.'],
]

export default function Hero() {
  const chapter = useChapter()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(ANSWER.length)
  const [scale, setScale] = useState(0.6)
  const screen = useRef<HTMLDivElement>(null)
  const frame = useTransform(chapter.progress, [0, 0.15, 0.55, 1], [0, 0, LAST, LAST])
  const lift = useTransform(chapter.progress, [0, 0.55, 1], [-135, -10, -10])
  const { canvas, draw } = useFrames({
    count: LAPTOP.frames,
    src,
    order: chapter.enabled ? ORDER : STILL_ORDER,
    active: true,
    paint: (ctx, img, i, W, H) => {
      setOpen(i === LAST)
      // Contact shadow follows the measured device silhouette.
      const [cx, by, bw] = LAPTOP.base[i]
      const pool = (rx: number, ry: number, a: number) => {
        ctx.save()
        ctx.translate((cx / 100) * W, (by / 100) * H)
        ctx.scale(1, ry / rx)
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
        g.addColorStop(0, `rgba(12, 38, 46, ${a})`)
        g.addColorStop(1, 'rgba(12, 38, 46, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, rx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      pool((bw / 100) * W * 0.62, H * 0.06, 0.18)
      pool((bw / 100) * W * 0.48, H * 0.014, 0.22)
      ctx.drawImage(img, 0, 0, W, H)
      // the poster under the canvas would double the silhouette
      ctx.canvas.parentElement?.classList.add('is-painted')
    },
  })

  useMotionValueEvent(frame, 'change', (value) => draw(value))
  useMotionValueEvent(chapter.progress, 'change', (value) => {
    const time = Math.max(0, Math.min(1, (value - 0.55) / 0.23)) * TASK_T[TASK_T.length - 1]
    const count = chapter.enabled ? TASK_T.filter(t => t <= time).length : ANSWER.length
    setTyped(previous => previous === count ? previous : count)
  })
  useEffect(() => {
    draw(chapter.enabled ? frame.get() : LAST, true)
    if (!chapter.enabled) setTyped(ANSWER.length)
  }, [chapter.enabled, draw, frame])
  useEffect(() => {
    const el = screen.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / DISPLAY_W))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const s = LAPTOP.screen
  return (
    <section ref={chapter.ref} id="top" className="motion-chapter clinic-chapter" data-motion={chapter.enabled} aria-labelledby="hero-h">
      <div className="chapter-pin">
        <div className="wrap chapter-layout">
          <div className="chapter-copy">
            <span className="chapter-kicker">PsyClick - a supervised clinic session</span>
            <h1 id="hero-h">{chapter.enabled ? COPY[chapter.active][0] : COPY[0][0]}</h1>
            <p className="lead">{chapter.enabled ? COPY[chapter.active][1] : COPY[2][1]}</p>
            <div className="btn-row">
              <a className="btn btn-primary" href={INSTALLER.href} target="_blank" rel="noopener noreferrer"><Download size={17} aria-hidden="true" />Download for Windows</a>
              <a className="link" href="#session">Follow a session <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
            <p className="chapter-sample">Windows 10+ - keyboard and mouse - works offline</p>
            <p className="device-caption chapter-sample">Illustrative task - &ldquo;It worked out fine.&rdquo;</p>
          </div>
          <div className="depth-stage clinic-stage">
            <motion.div className="clinic-device" style={chapter.enabled ? { y: lift } : undefined}>
              <div className="laptop" role="img" aria-label="Illustrative session on a clinic laptop. The answer has a 0.90 second gap before fine." style={{ aspectRatio: `${LAPTOP.w} / ${LAPTOP.h}` }}>
                <img className="laptop-poster" src={src(LAST)} alt="" width={1400} height={875} fetchPriority="high" onError={event => { if (!event.currentTarget.src.endsWith('f000.webp')) event.currentTarget.src = src(0) }} />
                <canvas ref={canvas} width={LAPTOP.w} height={LAPTOP.h} />
                <div ref={screen} className={`laptop-screen${open ? ' on' : ''}`} style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%`, opacity: open ? 1 : 0 }}>
                  <div className="laptop-display" style={{ width: DISPLAY_W, height: 500, transform: `scale(${scale})` }}><TaskScreen typed={typed} /></div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
        <div className="wrap"><ChapterControls labels={['Consent & setup', 'Warm-up', 'Guided task']} active={chapter.active} goTo={chapter.goTo} /></div>
      </div>
    </section>
  )
}
