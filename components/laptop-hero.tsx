'use client'

import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { HERO_DEMO_LABEL, HeroReport, HeroWindow, useTyping } from '@/components/hero-demo'
import { EASE } from '@/components/landing-kit'
import { LAPTOP } from '@/components/device-meta'

/*
 * A laptop rendered in Blender: as the hero scrolls, the camera settles in front
 * of it and the lid opens (an eased frame sequence drawn to a canvas, scrubbed by
 * scroll through a spring). At the open pose the live PsyClick window takes over
 * the screen, aligned to the screen corners Blender reported. Scrolling back
 * closes it again. Reduced motion gets the open laptop and the finished line.
 */

const DISPLAY_W = 800
const DISPLAY_H = 500
const src = (i: number) => `/art/laptop/f${String(i).padStart(3, '0')}.webp`
const LAST = LAPTOP.frames - 1

export default function LaptopHero({ progress }: { progress: MotionValue<number> }) {
  const reduce = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const frames = useRef<HTMLImageElement[]>([])
  const [open, setOpen] = useState(false)
  const [scale, setScale] = useState(0.6)
  const typed = useTyping(open)

  // Scroll position to frame position, smoothed so wheel steps glide
  const target = useTransform(progress, [0.02, 0.5], [0, LAST], { clamp: true })
  const pos = useSpring(target, { stiffness: 140, damping: 28, mass: 0.6 })

  // Draws a fractional position: frame i, with frame i + 1 blended over it, so the
  // sequence stays smooth between rendered frames
  const draw = (p: number) => {
    const c = canvas.current
    const i = Math.max(0, Math.min(LAST, Math.floor(p)))
    const img = frames.current[i]
    if (!c || !img || !img.complete || !img.naturalWidth) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.globalAlpha = 1
    ctx.drawImage(img, 0, 0, c.width, c.height)
    const next = frames.current[i + 1]
    const f = p - i
    if (f > 0.01 && next?.complete && next.naturalWidth) {
      ctx.globalAlpha = f
      ctx.drawImage(next, 0, 0, c.width, c.height)
      ctx.globalAlpha = 1
    }
  }

  // Load the sequence; whichever frame matches the current scroll paints first
  useEffect(() => {
    const order = reduce ? [LAST] : Array.from({ length: LAPTOP.frames }, (_, i) => i)
    let alive = true
    order.forEach((i) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = src(i)
      frames.current[i] = img
      img.onload = () => {
        if (!alive) return
        const now = reduce ? LAST : pos.get()
        if (Math.floor(now) === i || Math.floor(now) + 1 === i) draw(now)
      }
    })
    if (reduce) setOpen(true)
    return () => {
      alive = false
    }
    // draw and pos are stable for this component's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  useMotionValueEvent(pos, 'change', (p) => {
    if (reduce) return
    draw(p)
    const isOpen = p >= LAST - 0.15
    setOpen((o) => (o === isOpen ? o : isOpen))
  })

  // Fit the fixed-size display into the rendered screen
  useEffect(() => {
    const el = screen.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DISPLAY_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const s = LAPTOP.screen
  return (
    <div className="lx" role="img" aria-label={HERO_DEMO_LABEL} style={{ aspectRatio: `${LAPTOP.w} / ${LAPTOP.h}` }}>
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
      <motion.div
        className="lx-report"
        initial={{ opacity: 0, y: 24 }}
        animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.9, ease: EASE, delay: open ? 0.5 : 0 }}
      >
        <HeroReport />
      </motion.div>
    </div>
  )
}
