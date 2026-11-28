'use client'

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'

import AppDashboard from '@/components/app-dashboard'
import { MONITOR } from '@/components/device-meta'

/*
 * The real dashboard replica, running on a clinic monitor rendered in Blender.
 * The live dashboard is fitted to the monitor's screen corners, a report fragment
 * floats beside the device, and the stage leans slightly toward the pointer.
 * Transforms only; phones and reduced motion get the device without the lean.
 */

const DISPLAY_W = 1280
const DISPLAY_H = 800

function Float({
  className,
  depth,
  progress,
  children,
}: {
  className: string
  depth: number
  progress: ReturnType<typeof useScroll>['scrollYProgress']
  children: React.ReactNode
}) {
  // Nearer cards (bigger depth) travel further: parallax reads as distance
  const y = useTransform(progress, [0, 1], [depth * 90, depth * -90])
  return (
    <motion.div className={`ds-float ${className}`} style={{ y, translateZ: depth * 60 }} aria-hidden="true">
      {children}
    </motion.div>
  )
}

export default function DashStage() {
  const stage = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.6)
  // read after mount so server and client render the same first frame
  const prefersReduced = useReducedMotion()
  const [reduce, setReduce] = useState(false)
  useEffect(() => setReduce(!!prefersReduced), [prefersReduced])
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] })

  // Pointer lean, springy and small
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotY = useSpring(useTransform(px, [-0.5, 0.5], [-2.5, 2.5]), { stiffness: 120, damping: 20 })
  const rotX = useSpring(useTransform(py, [-0.5, 0.5], [2, -2]), { stiffness: 120, damping: 20 })

  useEffect(() => {
    const el = stage.current
    if (!el || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      px.set((e.clientX - r.left) / r.width - 0.5)
      py.set((e.clientY - r.top) / r.height - 0.5)
    }
    const onLeave = () => {
      px.set(0)
      py.set(0)
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [px, py, reduce])

  // Fit the fixed-size dashboard into the rendered screen
  useEffect(() => {
    const el = screen.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DISPLAY_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const s = MONITOR.screen
  return (
    <div ref={stage} className="ds-stage mx">
      <motion.div className="ds-rig" style={reduce ? undefined : { rotateX: rotX, rotateY: rotY }}>
        <div className="mx-device" style={{ aspectRatio: `${MONITOR.w} / ${MONITOR.h}` }}>
          <span
            className="mx-shadow"
            aria-hidden="true"
            style={{ left: `${MONITOR.foot.l}%`, width: `${MONITOR.foot.w}%`, top: `${MONITOR.foot.bottom}%` }}
          />
          <img className="mx-img" src={MONITOR.src} alt="" width={MONITOR.w} height={MONITOR.h} loading="lazy" decoding="async" />
          <div
            ref={screen}
            className="mx-screen"
            style={{ left: `${s.l}%`, top: `${s.t}%`, width: `${s.w}%`, height: `${s.h}%` }}
          >
            <div className="mx-display" style={{ width: DISPLAY_W, height: DISPLAY_H, transform: `scale(${scale})` }}>
              <AppDashboard />
            </div>
          </div>
        </div>

        <Float className="ds-flag" depth={1.4} progress={scrollYProgress}>
          <span className="ds-k mono">C-002 · Oct 3, 10:05 AM</span>
          <span className="pd-pill follow">Follow up</span>
          <p>Self-report says mild. Typing is 38% slower than this client’s own baseline.</p>
        </Float>
      </motion.div>
    </div>
  )
}
