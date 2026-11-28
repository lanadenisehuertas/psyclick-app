'use client'

import { useMotionValueEvent, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { HERO_DEMO_LABEL, HeroWindow } from '@/components/hero-demo'
import { LAPTOP } from '@/components/device-meta'
import { ANSWER, PAUSE_INDEX } from '@/lib/session-sample'

/*
 * The clinic laptop, rendered in Blender as a 60-frame sequence and scrubbed by
 * the hero's scroll progress. One frame is drawn at a time (never two blended
 * over each other, which ghosts the semi-transparent edges), with a contact
 * shadow drawn from that frame's measured silhouette so it stays under the base.
 *
 * The live PsyClick task window covers the screen only at the open pose, the one
 * frame the screen rectangle was measured on. Its typing follows scroll: the
 * answer runs up to the pause, holds there, then finishes the word.
 *
 * Loading: the closed and open frames first, then the rest, nearest to the
 * current position first, a few at a time. Until a frame is ready the nearest
 * loaded one is drawn; before any is ready a plain <picture> poster shows (the
 * open frame under reduced motion, picked by the browser from the first paint).
 */

const DISPLAY_W = 800
const DISPLAY_H = 500
const LAST = LAPTOP.frames - 1
const src = (i: number) => `/art/laptop/f${String(i).padStart(3, '0')}.webp`
const PARALLEL = 4
// no scrubbing: reduced motion, or a screen too short to pin the hero
const STILL = '(prefers-reduced-motion: reduce), (max-height: 500px)'

export const HERO_RANGE = { open: [0.15, 0.55], type: [0.58, 0.76] } as const

/** typed characters for a scroll position: up to the pause, a hold, the rest */
function typedAt(p: number) {
  const [a, b] = HERO_RANGE.type
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  if (t < 0.5) return Math.floor((t / 0.5) * PAUSE_INDEX)
  if (t < 0.72) return PAUSE_INDEX
  return Math.min(ANSWER.length, PAUSE_INDEX + Math.ceil(((t - 0.72) / 0.28) * (ANSWER.length - PAUSE_INDEX)))
}

export default function LaptopHero({ progress, reduce }: { progress: MotionValue<number>; reduce: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLImageElement | undefined)[]>([])
  const shown = useRef(-1)
  const [painted, setPainted] = useState(false)
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(0)
  const [scale, setScale] = useState(0.6)

  // scroll position to frame position, smoothed so wheel steps glide
  const target = useTransform(progress, [...HERO_RANGE.open], [0, LAST], { clamp: true })
  const pos = useSpring(target, { stiffness: 160, damping: 30, mass: 0.6 })

  const ready = (i: number) => {
    const img = frames.current[i]
    return !!img && img.complete && img.naturalWidth > 0
  }

  // nearest decoded frame to i, so a missing frame never leaves a hole
  const nearest = (i: number) => {
    for (let d = 0; d <= LAST; d++) {
      if (i - d >= 0 && ready(i - d)) return i - d
      if (i + d <= LAST && ready(i + d)) return i + d
    }
    return -1
  }

  const draw = (want: number) => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const i = nearest(want)
    if (i < 0 || i === shown.current) return
    shown.current = i
    const { width: W, height: H } = c
    ctx.clearRect(0, 0, W, H)
    // contact shadow from this frame's silhouette: a wide soft pool and a tight core
    const [cx, by, bw] = LAPTOP.base[i]
    const x = (cx / 100) * W
    const y = (by / 100) * H
    const pool = (rx: number, ry: number, alpha: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(1, ry / rx)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
      g.addColorStop(0, `rgba(15, 42, 51, ${alpha})`)
      g.addColorStop(1, 'rgba(15, 42, 51, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, rx, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    pool((bw / 100) * W * 0.62, H * 0.06, 0.2)
    pool((bw / 100) * W * 0.48, H * 0.014, 0.22)
    ctx.drawImage(frames.current[i]!, 0, 0, W, H)
    setPainted(true)
    const isOpen = i === LAST
    setOpen((o) => (o === isOpen ? o : isOpen))
  }

  // load: closed and open poses first, then outward from where the scroll is
  useEffect(() => {
    // the prop arrives after hydration; the media query is known now
    if (reduce || window.matchMedia(STILL).matches) return
    let alive = true
    const start = Math.round(pos.get())
    const queue = [0, LAST, ...Array.from({ length: LAST - 1 }, (_, k) => k + 1).sort((a, b) => Math.abs(a - start) - Math.abs(b - start))]
    let next = 0
    const pump = () => {
      if (!alive || next >= queue.length) return
      const i = queue[next++]
      const img = new Image()
      img.decoding = 'async'
      const done = () => {
        if (!alive) return
        draw(Math.round(pos.get()))
        pump()
      }
      img.onload = done
      img.onerror = done
      img.src = src(i)
      frames.current[i] = img
    }
    for (let k = 0; k < PARALLEL; k++) pump()
    return () => {
      alive = false
      frames.current.forEach((img) => {
        if (img) img.onload = img.onerror = null
      })
    }
    // draw and pos are stable for this component's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  useMotionValueEvent(pos, 'change', (p) => {
    if (!still) draw(Math.round(p))
  })
  useMotionValueEvent(progress, 'change', (p) => {
    if (still) return
    const n = typedAt(p)
    setTyped((t) => (t === n ? t : n))
  })
  const [still, setStill] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(STILL)
    const update = () => setStill(reduce || mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reduce])
  useEffect(() => {
    if (still) {
      setOpen(true)
      setTyped(ANSWER.length)
    }
  }, [still])

  // fit the fixed-size display into the rendered screen
  useEffect(() => {
    const el = screen.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DISPLAY_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const s = LAPTOP.screen
  return (
    <div className={`lx${painted ? ' is-painted' : ''}`} role="img" aria-label={HERO_DEMO_LABEL} style={{ aspectRatio: `${LAPTOP.w} / ${LAPTOP.h}` }}>
      <picture className="lx-poster">
        <source media={STILL} srcSet={src(LAST)} />
        <img src={src(0)} alt="" width={1400} height={875} fetchPriority="high" decoding="async" />
      </picture>
      <canvas ref={canvas} width={LAPTOP.w} height={LAPTOP.h} className="lx-canvas" />
      <div
        ref={screen}
        className={`lx-screen${open ? ' is-on' : ''}`}
        style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}
      >
        <div className="lx-display" style={{ width: DISPLAY_W, height: DISPLAY_H, transform: `scale(${scale})` }}>
          <HeroWindow typed={typed} />
        </div>
      </div>
    </div>
  )
}
