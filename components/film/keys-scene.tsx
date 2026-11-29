'use client'

import { useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { ANSWER, FLIGHT, PAUSE_INDEX, TASK_T, keyX } from '@/lib/session-sample'
import { loadOrder, useFrames } from './frames'

/*
 * The keystroke close-up: a Blender render of the studio laptop's keyboard
 * typing the illustrative answer with the session's own timing (one frame =
 * 40 ms). Scroll scrubs it. Each key flares teal as it goes down and keeps a
 * low glow, so the typed keys stay lit; the "f" after the 0.90 s gap flares
 * amber. Above it the same keys land as marks on a time line.
 *
 * Section: two screens; the stage holds for the second.
 * Reduced motion: the last frame, the whole answer and the whole trace.
 */

export const KEYS = { frames: 113, w: 1600, h: 1000, lead: 14, msPerFrame: 40 }
const LAST = KEYS.frames - 1
const src = (i: number) => `/art/keys/k${String(i).padStart(3, '0')}.webp`
const PRESS = TASK_T.map((t) => KEYS.lead + t / KEYS.msPerFrame)
const ORDER = loadOrder(KEYS.frames, [0, Math.round(PRESS[PAUSE_INDEX]), LAST, Math.round(PRESS[PAUSE_INDEX - 1])])

const TW = 1000
const TX = keyX(TW, 8)

export default function KeysScene() {
  const reduce = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const [frame, setFrame] = useState(0)

  const { canvas, draw } = useFrames({
    count: KEYS.frames,
    src,
    order: ORDER,
    active: near,
    paint: (ctx, img, _i, W, H) => {
      ctx.drawImage(img, 0, 0, W, H)
      ctx.canvas.parentElement?.classList.add('is-painted')
    },
  })

  // start loading a screen and a half before the section arrives
  useEffect(() => {
    const el = section.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '150% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  // the pause gets a third of the scroll, so the reader waits in it
  const target = useTransform(
    scrollYProgress,
    [0.03, 0.4, 0.74, 0.92],
    [0, PRESS[PAUSE_INDEX - 1], PRESS[PAUSE_INDEX], LAST],
    { clamp: true },
  )
  const pos = useSpring(target, { stiffness: 150, damping: 28, mass: 0.5 })

  useMotionValueEvent(pos, 'change', (v) => {
    if (reduce) return
    draw(v)
    const f = Math.round(v * 2) / 2
    setFrame((p) => (p === f ? p : f))
  })

  useEffect(() => {
    if (reduce && near) {
      draw(LAST, true)
      setFrame(LAST)
    }
  }, [reduce, near, draw])

  // what the scene shows at this frame
  const typed = PRESS.filter((p) => p <= frame + 0.25).length
  const waitFrom = PRESS[PAUSE_INDEX - 1]
  const waitTo = PRESS[PAUSE_INDEX]
  const waiting = Math.max(0, Math.min(1, (frame - waitFrom) / (waitTo - waitFrom)))
  const waitedMs = Math.round((waiting * FLIGHT[PAUSE_INDEX]) / 10) * 10

  return (
    <section ref={section} id="session" className="scene" aria-labelledby="session-h">
      <div className="scene-stick">
        <div className="scene-frame" aria-hidden="true">
          <img className="scene-poster" src={src(LAST)} alt="" width={KEYS.w} height={KEYS.h} loading="lazy" />
          <canvas ref={canvas} width={KEYS.w} height={KEYS.h} />
        </div>
        <div className="wrap scene-copy">
          <div className="scene-head">
            <h2 id="session-h">
              Every key, timed to the millisecond.
            </h2>
            <p>
              PsyClick keeps when each key goes down and comes up, never what the words mean. In this answer it found a
              0.90 s gap before “fine”.
            </p>
          </div>
          <figure className="scene-trace" aria-label="Illustrative answer “It worked out fine.”: 19 keys, with a 0.90 second gap before “fine”.">
            <p className="scene-text" aria-hidden="true">
              {ANSWER.split('').map((c, i) => (
                <span key={i} className={`${i < typed ? 'on' : ''}${i === PAUSE_INDEX ? ' amber' : ''}`}>
                  {c === ' ' ? ' ' : c}
                </span>
              ))}
            </p>
            <svg viewBox={`0 0 ${TW} 64`} aria-hidden="true">
              <line className="base" x1="0" x2={TW} y1="56" y2="56" />
              <rect
                className="gap"
                x={TX[PAUSE_INDEX - 1] + 6}
                y="6"
                height="50"
                rx="6"
                width={Math.max(0, (TX[PAUSE_INDEX] - TX[PAUSE_INDEX - 1] - 12) * (typed > PAUSE_INDEX ? 1 : waiting))}
              />
              {TX.map((x, i) => (
                <line
                  key={i}
                  className={`${i < typed ? 'on' : ''}${i === PAUSE_INDEX ? ' amber' : ''}`}
                  x1={x}
                  x2={x}
                  y1="56"
                  y2={i === PAUSE_INDEX ? 4 : 22 + ((i * 7) % 11)}
                />
              ))}
              {(waiting > 0 || typed > PAUSE_INDEX) && (
                <text className="gap-t" x={(TX[PAUSE_INDEX - 1] + TX[PAUSE_INDEX]) / 2} y="36">
                  {typed > PAUSE_INDEX ? '0.90 s' : `${(waitedMs / 1000).toFixed(2)} s`}
                </text>
              )}
            </svg>
            <p className="tag">Illustrative session · client C-002 · prompt 9 of 12</p>
          </figure>
        </div>
      </div>
    </section>
  )
}
