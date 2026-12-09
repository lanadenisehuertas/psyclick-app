import { ArrowUp, Download, HardDrive, ShieldCheck, Users, WifiOff } from 'lucide-react'

import { INSTALLER } from '@/lib/installer'
import Blobs from './blobs'
import FooterWord from './footer-word'

/* The download call, a footer of columns, and the dithered wordmark. */

const SPECS = [
  { icon: HardDrive, b: 'One installer', s: 'For every role in the clinic' },
  { icon: Users, b: 'Three roles', s: 'Administrators, clinicians and auditors' },
  { icon: WifiOff, b: 'Works offline', s: 'Sessions stay on the clinic computer' },
  { icon: ShieldCheck, b: 'Tamper-evident audit log', s: 'Plus encrypted, verified backups' },
]

const COLS = [
  {
    h: 'The product',
    links: [
      ['How it works', '#session'],
      ['The baseline', '#baseline'],
      ['The report', '#report'],
    ],
  },
  {
    h: 'The study',
    links: [
      ['Evidence', '#evidence'],
      ['Team', '#team'],
    ],
  },
  {
    h: 'Get it',
    links: [
      ['Download for Windows', INSTALLER.href],
      ['Back to top', '#top'],
    ],
  },
]

export default function Closing() {
  return (
    <footer id="download" className="t-close">
      <Blobs tone="night" />
      <div className="t-horizon night" aria-hidden="true" />
      <div className="wrap t-close-grid">
        <div className="t-close-cta">
          <h2 className="t-display small">Install PsyClick in three steps.</h2>
          <a className="btn btn-primary btn-xl" href={INSTALLER.href} download>
            <Download size={20} aria-hidden="true" /> Download for Windows
          </a>
          <p className="t-close-facts">
            <span>Version {INSTALLER.version}</span>
            <span>{INSTALLER.released}</span>
            <span>{INSTALLER.size}</span>
            <span>Windows 10 or later</span>
            <a href={INSTALLER.notes} target="_blank" rel="noopener noreferrer">
              Release notes
            </a>
          </p>
        </div>
        <div className="t-install">
          <h3>After the download</h3>
          <ol>
            <li>
              <b>Run {INSTALLER.file}</b>
              <p>
                If Windows says it protected your PC, choose <kbd>More info</kbd>, then <kbd>Run anyway</kbd>.
              </p>
            </li>
            <li>
              <b>Open PsyClick Secure</b>
              <p>The first start can take a few minutes while its local service starts. Later starts are quicker.</p>
            </li>
            <li>
              <b>Create the administrator account</b>
              <p>The first account on each computer is the administrator. Use 12 or more characters, with at least one letter and one number.</p>
            </li>
          </ol>
        </div>
      </div>
      <div className="wrap t-specs-wrap">
        <ul className="t-specs">
          {SPECS.map(({ icon: Icon, b, s }) => (
            <li key={b}>
              <Icon size={18} aria-hidden="true" />
              <b>{b}</b>
              <span>{s}</span>
            </li>
          ))}
        </ul>
        <p className="t-close-note">PsyClick supports a clinician’s judgement and does not diagnose. Use requires clinic or research authorization.</p>
      </div>

      <div className="wrap t-foot-cols">
        <div className="t-foot-brand">
          <p className="brand">
            <img src="/psyclick-mark.webp" alt="" width={28} height={28} />
            PsyClick
          </p>
          <p>Typing-rhythm screening for mental health clinics. Clinical decision support, not a diagnostic tool.</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.h} aria-label={c.h}>
            <p>{c.h}</p>
            {c.links.map(([label, href]) => (
              <a key={label} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {label}
              </a>
            ))}
          </nav>
        ))}
      </div>

      <div className="t-foot">
        <FooterWord />
        <div className="wrap t-foot-row">
          <p>© 2026 ByteMe · FEU Institute of Technology</p>
          <a href="#top">
            Back to top <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
