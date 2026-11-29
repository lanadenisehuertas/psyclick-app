'use client'

import { MotionConfig } from 'framer-motion'
import { ReactLenis } from 'lenis/react'
import { Download, Menu, X } from 'lucide-react'
import Script from 'next/script'
import { useEffect, useState } from 'react'

import { INSTALLER } from '@/lib/installer'
import Baseline from './baseline'
import { Closing, Evidence, Team } from './closing'
import Hero from './hero'
import KeysScene from './keys-scene'
import Method from './method'
import Report from './report'

/*
 * PsyClick, told as one session: the laptop opens, a client types, the keys
 * show the pause, the warm-up gives it meaning, eight steps turn it into a
 * flag, the report hands it to the clinician, the pilot study says how far it
 * has been tested, and the page ends on the download.
 *
 * Deal (taste skill): hero product · moments line-carries-colour (evidence) and
 * counter-rolls (evidence figures) · big scene: the keystroke close-up ·
 * nav centre · close type · footer columns · buttons pill.
 */

const LINKS = [
  ['How it works', '#session'],
  ['Report', '#report'],
  ['Evidence', '#evidence'],
  ['Team', '#team'],
] as const

function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="nav">
      <div className="wrap">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <a className="brand" href="#top" aria-label="PsyClick, back to top">
          <img src="/psyclick-icon.webp" alt="" width={28} height={28} />
          PsyClick
        </a>
        <nav className={`nav-links${open ? ' open' : ''}`} aria-label="Sections">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <a className="btn btn-primary nav-cta" href={INSTALLER.href} target="_blank" rel="noopener noreferrer">
          <Download size={17} aria-hidden="true" /> Download for Windows
        </a>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}

export default function Film() {
  useEffect(() => {
    document.documentElement.classList.add('is-ready')
  }, [])
  return (
    <ReactLenis root options={{ lerp: 0.12, smoothWheel: true, anchors: { offset: -72 } }}>
      <MotionConfig reducedMotion="user">
        <div className="film">
        <Script src="/assets/moments/moments.js" type="module" strategy="afterInteractive" />
        <Nav />
        <main id="main">
          <Hero />
          <KeysScene />
          <Baseline />
          <Method />
          <Report />
          <Evidence />
          <Team />
        </main>
        <Closing />
        </div>
      </MotionConfig>
    </ReactLenis>
  )
}
