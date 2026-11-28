'use client'

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Brain,
  Check,
  ClipboardList,
  Database,
  Download,
  FileText,
  HeartPulse,
  History,
  Keyboard,
  Lock,
  Menu,
  MousePointer2,
  Plus,
  RotateCcw,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
} from 'framer-motion'
import { ReactLenis, useLenis } from 'lenis/react'
import type React from 'react'
import { Suspense, useCallback, useEffect, useRef, useState, useTransition } from 'react'

import DashStage from '@/components/dash-stage'
import { EASE, Eyebrow, Reveal, useScrollSteps } from '@/components/landing-kit'
import {
  FEATURE_CARDS,
  CLINICIAN_STEPS,
  CLIENT_STEPS,
  ALGORITHM_STEPS,
  FAQ_ITEMS,
  TEAM_MEMBERS,
} from '@/lib/landing-data'
import DownloadHub from '@/components/download-hub'
import GuideFlow from '@/components/guide-flow'
import TryRhythm from '@/components/try-rhythm'
import IntroTakeover from '@/components/intro-takeover'

import LaptopHero, { HERO_RANGE } from '@/components/laptop-hero'
import CaptureScene from '@/components/capture-scene'
import BaselineLayers from '@/components/baseline-layers'
import ReportStack from '@/components/report-stack'
import { ChapterRail } from '@/components/scroll-chapter'
import AlgoVisual from '@/components/algo-visual'
import { INSTALLER } from '@/lib/installer'
import { ANSWER, DWELL, PAUSE_INDEX, keyX } from '@/lib/session-sample'

const NAV = [
  { href: '#guide', label: 'A session' },
  { href: '#algorithm', label: 'Method' },
  { href: '#report', label: 'Report' },
  { href: '#app', label: 'Dashboard' },
  { href: '#evidence', label: 'Evidence' },
  { href: '#download', label: 'Install' },
]

const ALGO_ICONS = [Activity, MousePointer2, BarChart3, Database, Brain, HeartPulse, ShieldCheck, Users]

type Token = string | { node: React.ReactNode; key: string }

function Word({ children, progress, range }: { children: React.ReactNode; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.4, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

/** Statement that inks in word by word as it scrolls; tokens may be inline illustrations. */
function ScrollWords({
  tokens,
  className,
  target,
}: {
  tokens: Token[]
  className?: string
  /** a hold wrapper: words fill across the whole hold instead of the paragraph's own pass */
  target?: React.RefObject<HTMLElement | null>
}) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll(
    target ? { target, offset: ['start 120px', 'end end'] } : { target: ref, offset: ['start 0.85', 'end 0.5'] },
  )
  const words = tokens.flatMap<Token>((t) => (typeof t === 'string' ? t.split(' ') : [t]))
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={typeof w === 'string' ? i : w.key} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {typeof w === 'string' ? w : w.node}
        </Word>
      ))}
    </p>
  )
}

/* ─── Sections ──────────────────────────────────────────── */

function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setHidden(y > lastY.current && y > window.innerHeight * 0.8)
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <nav className={`nav${scrolled ? ' scrolled' : ''}${hidden && !open ? ' nav-hidden' : ''}`} aria-label="Main">
        <a className="nav-brand" href="#top" aria-label="PsyClick home">
          <img src="/psyclick-icon.webp" alt="" width={28} height={28} />
          <span>PsyClick</span>
        </a>
        <div className="nav-pill">
          {NAV.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        <div className="nav-end">
          <a className="btn btn-ink btn-sm" href={INSTALLER.href} target="_blank" rel="noopener noreferrer" title={`${INSTALLER.file} on ${INSTALLER.host}`}>
            <Download size={15} /> Download<span className="nav-dl-long"> for Windows</span>
          </a>
          <button
            className="nav-toggle"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {NAV.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
            <a className="btn btn-ink" href={INSTALLER.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              <Download size={16} /> Download for Windows
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* The premise in one small figure: the sample answer, its timing marks and
   the gap, readable before any scrolling. */
const HT_W = 520
const HT_X = keyX(HT_W, 14)
function HeroTrace() {
  const F = PAUSE_INDEX
  return (
    <figure className="ht">
      <svg viewBox={`0 0 ${HT_W} 92`} role="img" aria-label="Illustrative trace of the typed answer “It worked out fine.”: even timing marks, then a 0.90 second gap before “fine”.">
        <rect className="ht-gap" x={HT_X[F - 1] + 4} y="8" width={HT_X[F] - HT_X[F - 1] - 8} height="62" rx="7" />
        <text className="ht-gap-t mono" x={(HT_X[F - 1] + HT_X[F]) / 2} y="26">
          0.90 s
        </text>
        <line className="ht-base" x1="6" x2={HT_W - 6} y1="70" y2="70" />
        {HT_X.map((x, i) => (
          <line key={i} className={`ht-mark${i === F ? ' amber' : ''}`} x1={x} x2={x} y1="70" y2={70 - DWELL[i] * 0.42} style={{ animationDelay: `${0.5 + i * 0.05 + (i >= F ? 0.35 : 0)}s` }} />
        ))}
        {ANSWER.split('').map((ch, i) => (
          <text key={i} className={`ht-ch mono${i === F ? ' amber' : ''}`} x={HT_X[i]} y="88">
            {ch}
          </text>
        ))}
      </svg>
      <figcaption>“It worked out fine.” <span className="mono">Illustrative answer to “Describe a decision you doubted.”</span></figcaption>
    </figure>
  )
}

const HERO_CHAPTERS = [
  {
    k: 'One desk',
    h: 'One desk. One session.',
    t: 'With consent, a clinician guides an adult through a 10 to 15 minute session on an ordinary keyboard and mouse.',
  },
  {
    k: 'Warm-up',
    h: 'Start with the person’s usual rhythm.',
    t: 'About two minutes of copying neutral text, then clicking circles, records how this person types and moves the cursor on this computer.',
  },
  {
    k: 'Prompts',
    h: 'Then follow the guided prompts.',
    t: 'PHQ-9, GAD-7 and twelve written prompts follow, each timed against that warm-up. This answer has a 0.90 s pause before “fine”.',
  },
]
// portrait tablets take the phone composition (kept in step with chapters.css)
const STACKED = '(min-width: 641px) and (max-aspect-ratio: 4/5)'
// progress where each chapter starts, and the reading point its control lands on
const HERO_STOPS = [0, 0.4, 0.6]
const HERO_READS = [0.3, 0.5, 0.86]

function Hero({ play, onReplay }: { play: boolean; onReplay: () => void }) {
  const ref = useRef<HTMLElement>(null)
  // read after mount so server and client render the same first frame
  const prefersReduced = useReducedMotion()
  const [reduce, setReduce] = useState(false)
  useEffect(() => setReduce(!!prefersReduced), [prefersReduced])
  const lenis = useLenis()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // The clinic laptop chapter. Opening (0 to .15): the headline over the closed
  // laptop. The headline lifts away, the lid opens (.15 to .55) while the laptop
  // moves beside the chapter copy, the task window types its answer (.58 to
  // .76), then the open pose holds and hands over to the session story.
  const copyY = useTransform(p, [0.1, 0.26], ['0vh', '-10vh'])
  const copyO = useTransform(p, [0.1, 0.24], [1, 0])
  const copyBlur = useTransform(p, [0.1, 0.24], ['blur(0px)', 'blur(8px)'])
  const chO = useTransform(p, [0.2, 0.3], [0, 1])
  const chY = useTransform(p, [0.2, 0.3], [24, 0])
  // Where the open screen ends: measured, because the stage width follows the
  // viewport. The stage scales about the open screen's centre (50%, 37.2%), so
  // the translate alone places that centre.
  const end = useRef({ x: 0, y: 0, s: 1, phone: false })
  useEffect(() => {
    const measure = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const phone = w <= 640
      const stageW = phone ? 2.1 * w : Math.min(1500, 1.18 * w)
      const stageH = 0.625 * stageW
      let top = 0.72 * h
      if (!phone) {
        // frame 0 puts the closed lid's top edge at 53% of the stage height
        const copy = ref.current?.querySelector<HTMLElement>('.sx-hero-copy')
        const copyBottom = copy ? copy.offsetTop + copy.offsetHeight : 0.7 * h
        top = Math.min(copyBottom + 28, h - 150) - 0.53 * stageH
        ref.current?.style.setProperty('--stage-top', `${Math.round(top)}px`)
      }
      // the open laptop spans 13% to 88.6% of the stage height (75.6%); its
      // screen is 43.97% of the stage wide, its centre 24.2% below the lid top
      // phones and portrait tablets stack the copy above the laptop, whose
      // base then rests just above the chapter controls
      const stacked = phone || window.matchMedia(STACKED).matches
      const screenW = 0.43974 * stageW
      const s = stacked
        ? Math.min((0.86 * w) / screenW, (0.5 * h) / (0.756 * stageH))
        : Math.min((0.42 * w) / screenW, (h - 170) / (0.756 * stageH))
      const cy = stacked ? h - 80 - 0.514 * stageH * s : 92 + 0.242 * stageH * s
      end.current = { s, x: stacked ? 0 : 0.17 * w, y: cy - (top + 0.372 * stageH), phone: stacked }
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const k = useTransform(p, [...HERO_RANGE.open], [0, 1], {
    ease: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  })
  // the laptop clears the chapter copy early, before the lid is high
  const stageX = useTransform(k, (v) => Math.sqrt(v) * end.current.x)
  // phones start the lift at once: the copy above needs the laptop in view sooner
  const stageY = useTransform(k, (v) => (end.current.phone ? Math.sqrt(v) : v) * end.current.y)
  const stageScale = useTransform(k, (v) => 0.92 + v * (end.current.s - 0.92))
  // the semantic chapter, and whether its controls are on screen: React state
  const [ch, setCh] = useState(0)
  const [railOn, setRailOn] = useState(false)
  useMotionValueEvent(p, 'change', (v) => {
    const i = HERO_STOPS.reduce((acc, st, n) => (v >= st ? n : acc), 0)
    setCh((c) => (c === i ? c : i))
    const on = v > 0.14
    setRailOn((r) => (r === on ? r : on))
  })
  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY + HERO_READS[i] * (el.offsetHeight - window.innerHeight)
    if (lenis) lenis.scrollTo(y, { duration: 1.1 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
  const lines: React.ReactNode[] = [
    'The words read fine.',
    <>
      The timing <span className="gt">shows a pause.</span>
    </>,
  ]
  const at = (to: TargetAndTransition, from: TargetAndTransition) => (play ? to : from)
  return (
    <section ref={ref} id="top" className="sx-hero">
      <div className="sx-hero-sticky">
        <motion.div
          className="sx-hero-copy"
          style={reduce ? undefined : { y: copyY, opacity: copyO, filter: copyBlur }}
        >
          <h1>
            {lines.map((line, i) => (
              <span className="line-mask" key={i}>
                <motion.span
                  initial={{ y: '110%' }}
                  animate={at({ y: '0%' }, { y: '110%' })}
                  transition={{ duration: 1, ease: EASE, delay: 0.3 + i * 0.14 }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={at({ opacity: 1, y: 0 }, { opacity: 0, y: 10 })}
            transition={{ duration: 0.8, ease: EASE, delay: 0.55 }}
          >
            <HeroTrace />
          </motion.div>
          <motion.p
            className="sx-hero-lede"
            initial={{ opacity: 0, y: 14 }}
            animate={at({ opacity: 1, y: 0 }, { opacity: 0, y: 14 })}
            transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
          >
            PsyClick is a Windows app for clinics. While a client answers PHQ-9, GAD-7 and twelve written prompts, it
            records the timing of keys and cursor movement, <span className="dim">compares it with the client’s own
            baseline, and flags changes for the clinician to review.</span>
          </motion.p>
          <motion.div
            className="sx-hero-actions"
            initial={{ opacity: 0, y: 14 }}
            animate={at({ opacity: 1, y: 0 }, { opacity: 0, y: 14 })}
            transition={{ duration: 0.8, ease: EASE, delay: 0.85 }}
          >
            <a className="btn sx-btn-light" href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
              <Download size={16} /> Download for Windows
            </a>
            <a className="sx-link" href="#guide">
              Follow a session <ArrowRight size={15} />
            </a>
            <button type="button" className="sx-replay" onClick={onReplay}>
              <RotateCcw size={14} /> Replay the opening
            </button>
          </motion.div>
          <motion.p
            className="sx-hero-facts"
            initial={{ opacity: 0 }}
            animate={at({ opacity: 1 }, { opacity: 0 })}
            transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
          >
            Windows 10 or later <i /> Keyboard and mouse <i /> Works offline <i /> Installer opens on {INSTALLER.host}
          </motion.p>
        </motion.div>
        <motion.div
          className="sx-hero-stage"
          initial={{ opacity: 0 }}
          animate={at({ opacity: 1 }, { opacity: 0 })}
          transition={{ duration: 1.2, ease: EASE, delay: 0.9 }}
          style={reduce ? undefined : { x: stageX, y: stageY, scale: stageScale }}
        >
          <LaptopHero progress={p} reduce={reduce} />
        </motion.div>
        <motion.div className="hx-chapters" style={reduce ? undefined : { opacity: chO, y: chY }}>
          <ol>
            {HERO_CHAPTERS.map((c, i) => (
              <li key={c.k} className={i === ch ? 'on' : i < ch ? 'past' : ''}>
                <h2>{c.h}</h2>
                <p>{c.t}</p>
              </li>
            ))}
          </ol>
        </motion.div>
        <div className={`hx-rail${railOn ? ' on' : ''}`} inert={!railOn}>
          <ChapterRail label="Opening chapters" items={HERO_CHAPTERS.map((c) => c.k)} active={ch} onGo={goTo} />
        </div>
      </div>
    </section>
  )
}

/* Keystroke timing as a field of bars: the gaps of one typed sentence, with
   one long pause. It wipes the page between the teal field and the paper. */
const RHYTHM = Array.from({ length: 84 }, (_, i) => {
  const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
  const pause = i === 51
  return { h: pause ? 1 : Math.round((0.26 + r * 0.56) * 1000) / 1000, d: Math.round((i / 84) * 0.45 * 1000) / 1000, pause }
})

function RhythmField({ dir, deep = false }: { dir: 'down' | 'up'; deep?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => ref.current?.style.setProperty('--p', v.toFixed(3)))
  return (
    <div ref={ref} className={`sx-rhythm ${dir}${deep ? ' deep' : ''}`} aria-hidden="true">
      {RHYTHM.map((b, i) => (
        <i
          key={i}
          className={b.pause ? 'pause' : undefined}
          style={{ '--h': b.h, '--d': b.d } as React.CSSProperties}
        />
      ))}
    </div>
  )
}



function About() {
  // The statement holds on screen while its words light up with scroll
  const holdRef = useRef<HTMLDivElement>(null)
  return (
    <section id="overview" className="section about">
      <div ref={holdRef} className="about-pin">
      <div className="about-stick">
      <Reveal>
        <Eyebrow>About PsyClick</Eyebrow>
      </Reveal>
      <ScrollWords
        target={holdRef}
        className="statement"
        tokens={[
          'Adults can mask distress in a session. The rhythm of their typing and cursor movement often shifts anyway. PsyClick measures that hidden signal against each client’s own baseline and puts it in front of the clinician.',
        ]}
      />
      </div>
      <div className="about-spacer" aria-hidden="true" />
      </div>
      <div className="about-foot">
        <Reveal className="about-byline">
          <div className="avatar-stack">
            {TEAM_MEMBERS.map((m) => (
              <img key={m.name} src={m.photo} alt="" loading="lazy" decoding="async" />
            ))}
          </div>
          <p>
            Built by ByteMe at FEU Institute of Technology. PsyClick supports clinical judgment and never replaces
            diagnosis, crisis assessment, or emergency protocols.
          </p>
        </Reveal>
        <Reveal className="about-links" delay={0.08}>
          <a href="#app">
            See the dashboard <ArrowRight size={15} />
          </a>
          <a href="#evidence">
            Read the evidence <ArrowRight size={15} />
          </a>
        </Reveal>
      </div>

    </section>
  )
}

const READS = [
  ['Time between keys', 'flight time'],
  ['How long each key is held', 'dwell time'],
  ['Pauses and corrections', 'pause and error rate'],
  ['Cursor speed and path', 'velocity, jerk, path entropy'],
]
const NEVER = [
  ['What the words mean', 'text is not analysed'],
  ['The screen or other apps', 'only its own window'],
  ['Microphone or camera', 'never used'],
  ['Anything after the session', 'recording stops at the end'],
]

/** Exactly what is and is not recorded, stated next to the claim. */
function Reads() {
  return (
    <section id="what-it-reads" className="section reads" aria-labelledby="reads-title">
      <div className="section-head split">
        <Reveal>
          <Eyebrow>What it records</Eyebrow>
          <h2 id="reads-title">
            Timing, <span className="dim">never meaning.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="section-sub">
            PsyClick keeps when keys go down and up and how the cursor moves. What the client writes is never analysed.
          </p>
        </Reveal>
      </div>
      <div className="reads-grid">
        <Reveal className="reads-col yes">
          <h3>
            <i>
              <Check size={15} />
            </i>
            What PsyClick records
          </h3>
          <ul>
            {READS.map(([a, b]) => (
              <li key={a}>
                {a} <small>{b}</small>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="reads-col no" delay={0.08}>
          <h3>
            <i>
              <X size={15} />
            </i>
            What it never records
          </h3>
          <ul>
            {NEVER.map(([a, b]) => (
              <li key={a}>
                {a} <small>{b}</small>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <Reveal className="reads-note" delay={0.12}>
        <Shield size={16} /> PsyClick supports the clinician’s judgment. It does not diagnose, and it never replaces a crisis
        assessment or emergency protocol.
      </Reveal>
    </section>
  )
}

function AppShowcase() {
  return (
    <section id="app" className="section app-show">
      <div className="section-head center">
        <Reveal>
          <Eyebrow>Inside the app</Eyebrow>
          <h2>
            The report becomes <span className="dim">a row on the worklist.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="section-sub">
            Client C-002 joins the clinician’s dashboard as Follow up. Self-harm answers always sort first, then Review now,
            then Follow up. From the row the clinician opens the report, saves it as a PDF, or plans the check-in.
          </p>
        </Reveal>
      </div>
      <div className="lab-frame">
        <DashStage />
      </div>
      <p className="dash-note">Interactive sample with illustrative data. Click a row: the layout mirrors the PsyClick dashboard.</p>
    </section>
  )
}

/** The thesis results, each as a question with a measure, a method and a limit. */
const STUDY = [
  {
    q: 'Did the flags agree with the clinician?',
    value: 'κ = 1.00',
    measure: 'Agreement across the 15 clinical sessions (z = 5.44, p < .001).',
    method: 'Each session’s PsyClick result was compared with the attending clinician’s judgment.',
    limit: 'This is concordance on 15 sessions, not diagnostic accuracy.',
  },
  {
    q: 'Who is the reference group?',
    value: '71 of 105',
    measure: 'Healthy adults in the reference, out of 105 normative participants aged 18–64.',
    method: 'One session each, PHQ-9 and GAD-7 below 10, typing captured correctly.',
    limit: 'Adults aged 18–64 only.',
    subset: true,
  },
  {
    q: 'How was the software rated?',
    value: '4.64 / 5',
    measure: 'Software quality under ISO/IEC 25010.',
    method: 'Rated by five software engineering professionals.',
    limit: 'A software quality rating. It says nothing about clinical performance and is not a certification.',
  },
  {
    q: 'Does the computer change the timing?',
    value: '89.4–90.1%',
    measure: 'Share of timing variance between devices removed by device normalization.',
    method: 'Measured on four hardware setups.',
    limit: 'Four setups tested. Other hardware was not measured.',
  },
]

function Evidence() {
  return (
    <section id="evidence" className="sx-evidence ev">
      <div className="sx-wrap">
        <div className="ev-lead">
          <Reveal>
            <h2>
              15 of 15 clinical sessions <span className="gt">matched the attending clinician’s judgment.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="ev-limit-lead">Small clinical sample; larger studies are needed.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ol className="ev-fifteen" aria-label="15 sessions, 15 matched">
              {Array.from({ length: 15 }, (_, i) => (
                <li key={i}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                </li>
              ))}
            </ol>
            <p className="ev-source mono">Source: the PsyClick thesis study, ByteMe, FEU Institute of Technology</p>
          </Reveal>
        </div>

        <ul className="ev-grid">
          {STUDY.map((r, i) => (
            <Reveal key={r.q} delay={i * 0.06}>
              <li className="ev-card">
                <h3>{r.q}</h3>
                <p className="ev-value">{r.value}</p>
                {r.subset && (
                  <div className="ev-subset" role="img" aria-label="105 participants, of whom 71 healthy adults form the reference">
                    {Array.from({ length: 105 }, (_, k) => (
                      <i key={k} className={k < 71 ? 'in' : ''} />
                    ))}
                  </div>
                )}
                <dl>
                  <dt>Measure</dt>
                  <dd>{r.measure}</dd>
                  <dt>Method</dt>
                  <dd>{r.method}</dd>
                  <dt>Limit</dt>
                  <dd className="ev-limit">{r.limit}</dd>
                </dl>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

function RolePanels() {
  // Desktop/tablet: the section holds while scrolling walks Clinicians, Clients,
  // Administrators. Phones keep plain tabs (the stacked panel is taller than the screen).
  const { ref, active: roleIdx, goTo } = useScrollSteps(3, 88, '(min-width: 901px) and (min-height: 700px)')
  const active = (['clinicians', 'clients', 'admins'] as const)[roleIdx]
  const tabs = [
    { id: 'clinicians' as const, label: 'Clinicians', icon: UserCheck },
    { id: 'clients' as const, label: 'Clients', icon: Users },
    { id: 'admins' as const, label: 'Administrators', icon: ShieldCheck },
  ]

  return (
    <section id="for-clinicians" className="section roles">
      <span id="for-clients" className="anchor-alias" />
      <div ref={ref} className="roles-pin">
      <div className="roles-stick">
      <div className="section-head stack">
        <Reveal>
          <Eyebrow>Who it&apos;s for</Eyebrow>
          <h2>
            Built for everyone <span className="dim">in the room.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="segmented" role="tablist" aria-label="Choose a role">
            {tabs.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active === t.id}
                  className={active === t.id ? 'on' : ''}
                  onClick={() => goTo(tabs.findIndex((x) => x.id === t.id))}
                >
                  <Icon size={15} /> {t.label}
                </button>
              )
            })}
          </div>
        </Reveal>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          className="role-panel"
          role="tabpanel"
          initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {active === 'clinicians' && (
            <>
              <div className="role-copy">
                <h3>A complete workflow from consent to report.</h3>
                <p>
                  A repeatable path through consent, two warm-ups, two questionnaires and twelve written prompts, then a
                  report that puts the most urgent results first and compares each visit with the last.
                </p>
                <ul className="check-list">
                  <li><Check size={15} /> Consent recorded before anything is captured</li>
                  <li><Check size={15} /> Behaviour measured against the client&apos;s own baseline</li>
                  <li><Check size={15} /> Small signals listed, not only the overall result</li>
                  <li><Check size={15} /> Change since earlier sessions, visit by visit</li>
                  <li><Check size={15} /> Save as PDF and a full audit trail</li>
                </ul>
              </div>
              <div className="role-visual">
                <div className="mini-report">
                  <div className="mini-report-top">
                    <span>Assessment report</span>
                    <span className="pd-pill follow">Follow up</span>
                  </div>
                  <div className="mini-kpis">
                    {[
                      ['Behaviour change', '92', 'limit 78', 'cyan', 'Watch'],
                      ['Depression', '6', '/ 27', 'mint', 'Mild'],
                      ['Anxiety', '4', '/ 21', 'peri', 'Minimal'],
                    ].map(([k, v, unit, t, chip]) => (
                      <div key={k} className={`pd-stat t-${t}`}>
                        <small>{k}</small>
                        <strong>
                          {v} <em>{unit}</em>
                        </strong>
                        <b>{chip}</b>
                      </div>
                    ))}
                  </div>
                  <p className="mini-stood">What stood out</p>
                  <ul className="mini-signals">
                    <li className="watch">Typing slowed more than in 95% of healthy adults</li>
                    <li className="note">Long hesitation before prompt C4: 24 s</li>
                    <li className="note">Cursor lingered on “hard?” for 3.4 s</li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {active === 'clients' && (
            <>
              <div className="role-copy">
                <h3>Simple guided tasks, no right or wrong answers.</h3>
                <p>
                  Type a paragraph, click numbered circles, answer two short questionnaires, and write a few responses.
                  Move and type the way you normally would.
                </p>
                <ul className="check-list">
                  <li><Check size={15} /> Step-by-step guidance on every screen</li>
                  <li><Check size={15} /> Plain instructions, no technical terms</li>
                  <li><Check size={15} /> A calm, consistent session every time</li>
                  <li><Check size={15} /> Your clinician reviews every result with you</li>
                </ul>
              </div>
              <div className="role-visual">
                <div className="mini-task">
                  <div className="mini-report-top">
                    <span>Keyboard task</span>
                    <span className="mono muted">2 / 5</span>
                  </div>
                  <p className="mini-prompt">Type the paragraph below at your usual pace.</p>
                  <div className="mini-typing">
                    The quick brown fox jumps over the lazy dog near the river<b />
                  </div>
                  <div className="mini-rhythm" aria-hidden="true">
                    {[40, 65, 52, 80, 48, 72, 58, 90, 44, 68, 55, 76].map((h, i) => (
                      <span key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.09}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {active === 'admins' && (
            <>
              <div className="role-copy">
                <h3>Accounts, roles and records you can trust.</h3>
                <p>
                  Create accounts for clinicians and auditors, change roles, and check the audit trail. Everything works
                  offline and syncs when online, so every account signs in on any clinic computer.
                </p>
                <ul className="check-list">
                  <li><Check size={15} /> Administrator, clinician and auditor roles</li>
                  <li><Check size={15} /> Tamper-evident, hash-chained audit log</li>
                  <li><Check size={15} /> Encrypted, verified backups</li>
                  <li><Check size={15} /> Offline first, synced across devices</li>
                </ul>
              </div>
              <div className="role-visual">
                <div className="mini-accounts">
                  <div className="mini-report-top">
                    <span>Security center</span>
                    <span className="pd-pill clear">Synced</span>
                  </div>
                  {[
                    ['AS', 'Dr. A. Santos', 'Administrator'],
                    ['MR', 'M. Reyes', 'Clinician'],
                    ['JL', 'J. Lim', 'Auditor'],
                  ].map(([i, n, r]) => (
                    <div key={n} className="mini-account">
                      <i>{i}</i>
                      <span>
                        <strong>{n}</strong>
                        <small>{r}</small>
                      </span>
                      <b>Active</b>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      </div>
      <div className="roles-spacer" aria-hidden="true" />
      </div>
    </section>
  )
}

function Segments({ value, max, tone }: { value: number; max: number; tone: 'green' | 'blue' }) {
  return (
    <div className={`segments ${tone}`} aria-hidden="true">
      {Array.from({ length: max }).map((_, i) => (
        <i key={i} className={i < value ? 'on' : ''} style={{ transitionDelay: `${i * 30}ms` }} />
      ))}
    </div>
  )
}

const HEAT_WORDS: [string, number][] = [
  ['What', 0], ['words', 0.25], ['do', 0], ['you', 0], ['use', 0.1], ['to', 0], ['describe', 0.35], ['yourself', 0.7],
  ['on', 0], ['days', 0.15], ['when', 0], ['things', 0.2], ['are', 0], ['very', 0.3], ['hard?', 1],
]
const TOP_WORDS: [string, number][] = [['hard?', 3.4], ['yourself', 2.2], ['left', 1.9], ['down', 1.6]]

function heatColor(t: number) {
  // white → mint → cyan → periwinkle → deep blue, as in the app
  const stops: [number, number[]][] = [[0, [255, 255, 255]], [0.15, [112, 232, 192]], [0.45, [104, 216, 232]], [0.75, [120, 168, 216]], [1, [61, 95, 168]]]
  for (let k = 1; k < stops.length; k++) {
    const [p1, c1] = stops[k - 1]
    const [p2, c2] = stops[k]
    if (t <= p2) {
      const f = (t - p1) / (p2 - p1)
      return `rgb(${c1.map((v, n) => Math.round(v + (c2[n] - v) * f)).join(',')})`
    }
  }
  return 'rgb(61,95,168)'
}

function MiniRadar({ run }: { run: boolean }) {
  const axes = [['Behaviour', 96], ['Slowing', 97], ['Restless', 62], ['Anxiety', 58], ['Depression', 74]] as const
  const C = 90
  const R = 64
  const pt = (k: number, f: number) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / axes.length
    return [C + Math.cos(a) * R * f, C + Math.sin(a) * R * f]
  }
  const poly = (f: number) => axes.map((_, k) => pt(k, f).join(',')).join(' ')
  const client = axes.map(([, p], k) => pt(k, p / 100).join(',')).join(' ')
  return (
    <svg viewBox="-46 -6 272 192" className="mini-radar" aria-hidden="true">
      <polygon points={poly(1)} fill="#fbe3e1" />
      <polygon points={poly(0.95)} fill="#fcefd9" />
      <polygon points={poly(0.85)} fill="#e3f7ef" stroke="#3ccb9a" strokeDasharray="3 3" />
      {axes.map((_, k) => {
        const [x, y] = pt(k, 1)
        return <line key={k} x1={C} y1={C} x2={x} y2={y} stroke="#d9e6ea" />
      })}
      <motion.polygon
        points={client}
        fill="rgba(104,216,232,.4)"
        stroke="#3d5fa8"
        strokeWidth="2"
        style={{ originX: `${C}px`, originY: `${C}px` }}
        initial={{ scale: 0 }}
        animate={{ scale: run ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.2 }}
      />
      {axes.map(([name, p], k) => {
        const [x, y] = pt(k, 1.22)
        return (
          <text key={name} x={x} y={y} textAnchor={Math.abs(x - C) < 6 ? 'middle' : x > C ? 'start' : 'end'} fontSize="10.5" fill={p >= 95 ? '#b83a38' : p >= 85 ? '#9a5b00' : '#0f2a33'} fontWeight="600">
            {name}
          </text>
        )
      })}
    </svg>
  )
}

const FLAGS = [
  { label: 'No concerns', tone: 'clear', means: 'Timing matches the client’s own baseline and healthy adults.', next: 'Continue usual care.' },
  { label: 'Follow up', tone: 'follow', means: 'Responses are slowed or agitated compared with the baseline.', next: 'Check in with the client within 48–72 hours.' },
  { label: 'Review now', tone: 'review', means: 'A strong change across several signals.', next: 'Go through the report with the client during this visit.' },
  { label: 'Repeat session', tone: 'repeat', means: 'Not enough clean data, for example an interrupted session.', next: 'Run the session again. No result is given.' },
]

function Report() {
  const ringRef = useRef<HTMLDivElement>(null)
  const inView = useInView(ringRef, { once: true, amount: 0.4 })

  return (
    <section id="report" className="section report">
      <ReportStack />
      <div className="section-head center">
        <Reveal>
          <Eyebrow>The report</Eyebrow>
          <h2>
            The most important results, <span className="gt">first.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="section-sub">
            The same blocks as the Assessment report: overall result, what stood out, the profile against healthy adults,
            where attention lingered, and the questionnaires. Illustrative data for client C-002, the session above.
          </p>
        </Reveal>
      </div>

      <div className="lab-frame">
      <div ref={ringRef} className={`bento${inView ? ' in' : ''}`}>
        <Reveal className="tile tile-flag">
          <div className="t2-ring" style={{ '--p': inView ? 0.62 : 0 } as React.CSSProperties}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="50" className="ring-track" />
              <circle cx="60" cy="60" r="50" className="ring-fill" />
            </svg>
            <div className="ring-center">
              <small className="mono">T² score</small>
              <strong>69.7</strong>
            </div>
          </div>
          <span className="pd-pill follow">Follow up · slowed responses</span>
          <p>Above the healthy 95th percentile (59.1), below the 99th (86.5). Plan a follow-up conversation within 48–72 hours.</p>
        </Reveal>

        <Reveal className="tile tile-heat" delay={0.06}>
          <div className="tile-top">
            <strong>Where attention lingered</strong>
            <span className="mono muted">cursor rest per word</span>
          </div>
          <p className="heat-words">
            {HEAT_WORDS.map(([w, t], k) => (
              <span
                key={k}
                style={{ background: t ? heatColor(inView ? t : 0) : undefined, color: t > 0.8 ? '#fff' : undefined, fontWeight: t > 0.3 ? 600 : 400, transitionDelay: `${k * 40}ms` }}
              >
                {w}
              </span>
            ))}
          </p>
          <ol className="heat-top">
            {TOP_WORDS.map(([w, sec], k) => (
              <li key={w}>
                <span className="mono">{k + 1}</span> “{w.replace('?', '')}” <em className="mono">{sec.toFixed(1)} s</em>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="tile" delay={0.1}>
          <div className="tile-top">
            <strong>Depression · PHQ-9</strong>
          </div>
          <p className="tile-figure">
            6 <small>/ 27 · mild</small>
          </p>
          <Segments value={6} max={27} tone="green" />
        </Reveal>

        <Reveal className="tile" delay={0.14}>
          <div className="tile-top">
            <strong>Anxiety · GAD-7</strong>
          </div>
          <p className="tile-figure">
            4 <small>/ 21 · minimal</small>
          </p>
          <Segments value={4} max={21} tone="blue" />
        </Reveal>

        <Reveal className="tile tile-index" delay={0.18}>
          <div className="tile-top">
            <strong>Profile against healthy adults</strong>
          </div>
          <MiniRadar run={inView} />
        </Reveal>

        <Reveal className="tile tile-glacier" delay={0.22}>
          <div className="tile-top">
            <strong>What stood out</strong>
          </div>
          <ul className="stood-list">
            <li>Typing slowed more than in 95% of healthy adults</li>
            <li>Long hesitation before prompt C4: 24 s</li>
            <li>Mild depressive symptoms (PHQ-9 6)</li>
          </ul>
        </Reveal>
      </div>
      </div>

      <Reveal className="flag-table-wrap" delay={0.1}>
        <table className="flag-table">
          <caption>What each result means, and what the clinician does next</caption>
          <thead>
            <tr>
              <th scope="col">Result</th>
              <th scope="col">What it means</th>
              <th scope="col">Next step</th>
            </tr>
          </thead>
          <tbody>
            {FLAGS.map((f) => (
              <tr key={f.label}>
                <td>
                  <span className={`pd-pill ${f.tone}`}>{f.label}</span>
                </td>
                <td>{f.means}</td>
                <td>{f.next}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="flag-foot">
          <ShieldCheck size={15} /> A PHQ-9 self-harm answer is shown at the top of every report, whatever the result.
        </p>
      </Reveal>
    </section>
  )
}

// Methods each step is built on (moved here from the old marquee)
const ALGO_METHODS: string[][] = [
  ['Key down / up', 'Mouse x, y', 'ms timestamps'],
  ['Weighted kernel', '0.1 · 0.2 · 0.4 · 0.2 · 0.1'],
  ['8-feature vector', 'Attention heatmap'],
  ['EWMA', 'λ = 0.2'],
  ['Hotelling T²', 'Shrinkage covariance', 'Harrell–Davis cut-offs'],
  ['Psychomotor Slowing Index', 'Psychomotor Agitation Index'],
  ['Fuzzy logic', 'Seven rules'],
  ['71 healthy adults', 'Percentile ranks'],
]

// One line per step for readers who are not technical
const ALGO_PLAIN = [
  'Every key press and cursor move is logged with a timestamp.',
  'Shaky hand jitter is removed from the cursor path.',
  'Raw timing becomes eight measures, such as the time between keys.',
  'The warm-up typing becomes this client’s normal for today.',
  'All eight measures are checked together for an unusual shift.',
  'The shift is labelled as slowed down or sped up.',
  'Seven simple rules turn the results into one of four flags.',
  'Each measure is placed against 71 healthy adults.',
]

function Algorithm() {
  // The heading, timeline and panel hold on screen (sticky) while scrolling
  // walks through the eight steps, one per stretch of scroll.
  const { ref, active, goTo } = useScrollSteps(8, 88)
  const step = ALGORITHM_STEPS[active]
  const Icon = ALGO_ICONS[active] ?? Activity

  return (
    <section id="algorithm" className="section algorithm">
      <div ref={ref} className="algo-pin">
      <div className="algo-stick">
      <div className="section-head split">
        <Reveal>
          <Eyebrow>Behind the signals</Eyebrow>
          <h2>
            Eight steps <span className="dim">from keystroke to flag.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="section-sub">Each step runs in order inside a session, on the clinic computer. Keep scrolling to walk through them, or pick a step.</p>
        </Reveal>
      </div>
      <div className="algo-tl">
        <div className="algo-track" aria-hidden="true">
          <motion.i animate={{ scaleX: active / 7 }} transition={{ duration: 0.5, ease: EASE }} />
        </div>
        <ol className="algo-steps" role="tablist" aria-label="Algorithm steps">
          {ALGORITHM_STEPS.map((s, i) => {
            const StepIcon = ALGO_ICONS[i] ?? Activity
            return (
              <li key={s.num}>
                <button
                  role="tab"
                  aria-selected={active === i}
                  className={active === i ? 'on' : i < active ? 'past' : ''}
                  onClick={() => goTo(i)}
                >
                  <span className="algo-dot">
                    <StepIcon size={16} />
                  </span>
                  <span className="algo-step-num mono">{s.num.padStart(2, '0')}</span>
                  <span className="algo-step-title">{s.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            className="algo-panel"
            role="tabpanel"
            initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="algo-panel-side">
              <span className="icon-disc">
                <Icon size={18} />
              </span>
              <span className="mono">Step {step.num} of 8</span>
            </div>
            <div className="algo-panel-main">
              <h3>{step.title}</h3>
              <p className="algo-plain">
                <b>In plain words:</b> {ALGO_PLAIN[active]}
              </p>
              <AlgoVisual step={active} />
              <details className="algo-more">
                <summary>Technical detail</summary>
                <p className="algo-summary">{step.summary}</p>
                <p className="algo-detail-text">{step.detail}</p>
                <div className="algo-chips">
                  <span className="mono">Built on</span>
                  {ALGO_METHODS[active].map((m) => (
                    <b key={m}>{m}</b>
                  ))}
                </div>
              </details>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
      <div className="algo-spacer" aria-hidden="true" />
      </div>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(null)
  const [, startTransition] = useTransition()
  return (
    <section id="faq" className="section faq">
      <div className="faq-grid">
        <Reveal>
          <Eyebrow>FAQ</Eyebrow>
          <h2>
            Common <span className="dim">questions.</span>
          </h2>
          <p className="section-sub">
            Still unsure? Write to the team from the <a href="#team">team section</a>.
          </p>
        </Reveal>
        <div className="faq-list">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i
            return (
              <Reveal key={item.q} delay={Math.min(i, 5) * 0.04}>
                <div className={`faq-item${isOpen ? ' open' : ''}`}>
                  <button onClick={() => startTransition(() => setOpen(isOpen ? null : i))} aria-expanded={isOpen}>
                    <span>{item.q}</span>
                    <Plus size={18} className="faq-plus" />
                  </button>
                  <div className="faq-answer">
                    <div>
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** Each name drawn as its own timing strip: a small, deterministic signature. */
function NameTrace({ name }: { name: string }) {
  const chars = name.replace(/\s+/g, ' ').split('')
  let x = 2
  const marks = chars.map((c, i) => {
    const code = c.charCodeAt(0)
    x += i ? (c === ' ' ? 14 : 5 + (code % 5)) : 0
    return { x, h: c === ' ' ? 0 : 6 + (code % 9) }
  })
  return (
    <svg className="cr-sig" viewBox={`0 0 ${x + 4} 18`} aria-hidden="true">
      {marks.map((m, i) => (m.h ? <line key={i} x1={m.x} x2={m.x} y1="17" y2={17 - m.h} /> : null))}
    </svg>
  )
}

const EDGE = keyX(1440, 0)

function Credits() {
  return (
    <footer id="team" className="credits">
      <svg className="cr-edge" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        {EDGE.map((x, i) => (
          <line key={i} x1={x} x2={x} y1="0" y2={DWELL[i] * 0.42} className={i === PAUSE_INDEX ? 'amber' : undefined} />
        ))}
      </svg>
      <div className="cr-inner">
        <Reveal className="cr-head">
          <h2>Made by ByteMe.</h2>
          <p>
            A thesis project in BS Computer Science (Software Engineering) at FEU Institute of Technology, advised by
            Mr. Justine Jude C. Pura.
          </p>
        </Reveal>
        <ul className="cr-team">
          {TEAM_MEMBERS.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.06}>
              <li>
                <img src={m.photo} alt={m.name} width={320} height={400} loading="lazy" decoding="async" />
                <strong>{m.name}</strong>
                <NameTrace name={m.name} />
                <span>{m.role}</span>
                <a href={`mailto:${m.email}`}>{m.email}</a>
              </li>
            </Reveal>
          ))}
        </ul>

        <div className="cr-end">
          <svg className="cr-rest" viewBox="0 0 1440 12" preserveAspectRatio="none" aria-hidden="true">
            {EDGE.map((x, i) => (
              <line key={i} x1={x} x2={x} y1="12" y2="6" />
            ))}
          </svg>
          <nav className="cr-links" aria-label="Footer">
            <a href="#evidence">Evidence</a>
            <a href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
              Download for Windows <ArrowUpRight size={14} />
            </a>
            <a href="#download">Install steps</a>
            <a href="#team">Contact the team</a>
            <a href="#top">Back to top</a>
          </nav>
          <p className="cr-mark" aria-hidden="true">
            PsyClick
          </p>
          <p className="cr-disc">
            PsyClick is clinical decision support. It does not replace clinical judgment, diagnosis, crisis assessment or
            emergency protocols. Use requires clinic or research authorization.
          </p>
          <p className="cr-by">© 2026 PsyClick by ByteMe · FEU Institute of Technology</p>
        </div>
      </div>
    </footer>
  )
}

/* ─── Page ──────────────────────────────────────────────── */

/**
 * Looping CSS animations keep the compositor and style engine busy even when
 * their section is far off screen. Mark sections that are out of view so CSS
 * can pause them; anything on screen (plus a margin) runs exactly as designed.
 */
let pauseIO: IntersectionObserver | null = null
function getPauseIO() {
  pauseIO ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.toggleAttribute('data-offscreen', !e.isIntersecting)),
    { rootMargin: '300px 0px' },
  )
  return pauseIO
}

/**
 * Placed after each group of sections (inside its Suspense boundary). Its effect
 * runs only once that group has hydrated, so data-offscreen is never stamped on
 * server HTML that React has yet to hydrate (which caused hydration mismatches).
 * It observes the sections between itself and the previous marker.
 */
function PauseOffscreen() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const io = getPauseIO()
    const els: Element[] = []
    let el = ref.current?.previousElementSibling ?? null
    while (el && !el.hasAttribute('data-pause-marker')) {
      if (el.matches('section, footer, div')) els.push(el)
      el = el.previousElementSibling
    }
    els.forEach((e) => io.observe(e))
    return () => els.forEach((e) => io.unobserve(e))
  }, [])
  return <span ref={ref} data-pause-marker="" hidden />
}


/**
 * Direct visits to #app, #evidence or #download: once the page has hydrated
 * (pinned sections change the page height), land on the requested section.
 */
function HashEntry() {
  const lenis = useLenis()
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!lenis || !id) return
    const land = () => {
      const el = document.getElementById(id)
      if (el) lenis.scrollTo(el, { immediate: true, offset: id === 'top' ? 0 : -80 })
    }
    land()
    const t = window.setTimeout(land, 600)
    return () => clearTimeout(t)
  }, [lenis])
  return null
}

export default function Landing() {
  // The opening takeover no longer blocks the page; the hero offers a replay.
  const [replay, setReplay] = useState(false)
  const endReplay = useCallback(() => setReplay(false), [])
  // Hydrated: fade out the page loader painted by the layout
  useEffect(() => {
    document.documentElement.classList.add('pc-ready')
  }, [])
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, anchors: { offset: -80 } }}>
      <MotionConfig reducedMotion="user">
        <HashEntry />
        <IntroTakeover open={replay} onDone={endReplay} />
        <main className="pc">
          <Nav />
          <Hero play onReplay={() => setReplay(true)} />
          <PauseOffscreen />
          <About />
          <PauseOffscreen />
          {/* Suspense boundaries let React hydrate below-the-fold sections in
              separate, interruptible chunks instead of one long task. */}
          <Suspense>
            <RhythmField dir="up" deep />
            <GuideFlow />
            <CaptureScene />
            <RhythmField dir="down" deep />
            <BaselineLayers />
            <Reads />
            <TryRhythm />
            <PauseOffscreen />
          </Suspense>
          <Suspense>
            <RhythmField dir="up" deep />
            <Algorithm />
            <RhythmField dir="down" deep />
            <PauseOffscreen />
          </Suspense>
          <Suspense>
            <Report />
            <AppShowcase />
            <RolePanels />
            <RhythmField dir="up" />
            <Evidence />
            <DownloadHub />
            <PauseOffscreen />
          </Suspense>
          <Suspense>
            <Faq />
            <PauseOffscreen />
          </Suspense>
          <Credits />
          <PauseOffscreen />
        </main>
      </MotionConfig>
    </ReactLenis>
  )
}
