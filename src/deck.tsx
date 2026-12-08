import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import * as S from './scenes'
import * as C from './concepts'
import './deck.css'

// Three forms, so a slide says what it is before its heading does:
//   paper  — supplier material, cream (slide 3)
//   window — the running system, only where software is the subject
//   ruled  — the team's claims and decisions: type, fine rules, aligned figures
type Slide = { k: string; h?: ReactNode; p?: ReactNode; layout: 'cover' | 'split' | 'full' | 'ruled' | 'close'; scene?: () => ReactNode; rows?: Row[]; src?: string }
type Row = [string, string?, string?]

const TEAM = ['Ashritha Gonuguntla', 'Hrishikesh Bhardwaj', '[Full name]', '[Full name]', '[Full name]']

const SLIDES: Slide[] = [
  { k: '', layout: 'cover' },
  { k: 'Agenda', h: 'Organized around the decisions that mattered', layout: 'ruled',
    rows: [['Context and problem', 'What made this hard, for whom, under which constraints', '6 min'], ['How the system meets its goals', 'Claims, evidence, and a live demo', '7 min'], ['Engineering with AI', 'Where it helped, where it misled us, how we checked', '5 min'], ['Three consequential decisions', 'Contract, threshold, catalog write path', '10 min'], ['How the project evolved', 'Requirements change, revised assumptions', '10 min'], ['Reflection', 'What transfers to the next project', '8 min']] },

  { k: '01 · Context', h: 'eParts types datasheet values into its catalog by hand', p: 'We read the PDF, predict each catalog value, and ask a person when the evidence is thin. Most values are not in the PDF at all.', layout: 'split', scene: S.DatasheetScene, src: 'instructions/10 · decision 2' },
  { k: '01 · Stakeholders', h: 'Every value we cannot prove becomes someone’s work', layout: 'ruled',
    rows: [['eParts catalog team', 'Reviews what we route to them; their hours are the real budget', 'R-005'], ['eParts decision makers', 'Sign off the threshold, the schema and the review screen', 'R-023'], ['PIMS reviewers', 'The last gate into the live catalog. We never mark a revision ready', 'decision 16'], ['eParts IT', 'Owns the Azure we run on; we deploy without admin rights', 'decisions 6, 7'], ['Suppliers', 'Write the datasheets, each in their own layout and wording', 'indirect']], src: 'risk-register-v3 · instructions/10' },
  { k: '01 · What made it hard', h: 'The model learns from catalog text. Production sends PDFs.', layout: 'full', scene: C.GapScene, src: 'docs/results/ML_DEMO_NUMBERS_2026-11-16.md · §2' },
  { k: '01 · Priorities', h: 'A wrong value published silently is worse than a value left for review', layout: 'ruled',
    rows: [['Safety', 'No unreviewed value becomes catalog truth', 'ADR 0004'], ['Traceability', 'Every decision carries a name and a time', 'ADR 0010'], ['Reliability', 'One bad PDF never stops a run', 'ADR 0006'], ['Constraints', 'CPU only · eParts’ own Azure · no admin rights · 5 GB model', 'instructions/10']] },

  { k: '01 · Risks', h: 'Most of the risks sat outside the code', layout: 'ruled',
    rows: [['Review backlog', 'A stricter line sends more values to people than they can absorb', 'R-005'], ['Accuracy we can’t trust', 'All labelled data went into training; no held-out truth', 'R-036'], ['Requirements moving', 'ETIM arrived after the design was set', 'R-037'], ['Decisions waiting', 'Threshold and schema sign-off depend on a busy client', 'R-023'], ['Non-deterministic reading', 'OCR and LLMs can read the same PDF two ways', 'constraints']], src: 'docs/engineering/risk-register-v3 · instructions/10 · constraints' },
  { k: '02 · The system', h: 'One PDF, eight visible steps, on eParts’ Azure', p: 'Blob upload, OCR by two engines, ML prediction, review, ETIM 10.0, then PIMS staging every five minutes.', layout: 'split', scene: S.PipelineScene, src: 'README.md · How it works' },
  { k: '02 · Claim: no silent wrong values', h: 'Every value is routed. Automatic only on strong evidence.', p: 'At 0.85 or more, and only when a rule or exact part number backs it. GPT and sibling values always go to a person.', layout: 'split', scene: S.RoutingScene, src: 'instructions/10 · decisions 8, 11, 12' },
  { k: '02 · Claim: built to the quality plan', h: 'Every change passes the same gates', p: 'Quality plan audited against the repo: 60% to 78% met. Safety mechanisms at 95%.', layout: 'split', scene: S.GatesScene, src: 'docs/quality-plan-status.md' },
  { k: '02 · Demo', h: 'Where the document is silent, a person answers', layout: 'full', scene: C.ReviewWide, src: 'README.md · Try it · eParts reviews alone since November 22' },

  { k: '03 · AI in engineering', h: 'Agents write code. Gates and people judge it.', p: 'AI reads PDFs in the product, always reviewed. Agents write code under a rules file and frozen boundaries. AI never grades results.', layout: 'split', scene: S.PRScene, src: 'AGENTS.md · pull request #160' },
  { k: '03 · Where AI misled us', h: 'An agent-built scorer reported 46.5% error. Auditing it gave 28.3%.', p: 'We now audit the measuring instrument before believing the measurement.', layout: 'split', scene: C.AuditFigures, src: 'docs/results/BLIND_SCORE_2026-11-13.md' },

  { k: '04 · Decision 1 of 3', h: 'Freeze the boundary between ingestion and ML', p: 'Two sub-teams, parts changing weekly. A versioned record and an idempotency key turn silent drift into a refusal.', layout: 'split', scene: C.ContractSheet, src: 'ADR 0021 · docs/extraction_handoff_spec.md' },
  { k: '04 · Decision 2 of 3', h: 'Keep the auto-accept line at 0.85', layout: 'full', scene: C.ThresholdLine, src: 'instructions/10 · decisions 8, 9 · ML_DEMO_NUMBERS §4' },
  { k: '04 · Decision 3 of 3', h: 'Reach the catalog through PIMS reviewers, never around them', p: 'A sweep sends each document to its own staging revision. Parts PIMS doesn’t know are held, not created.', layout: 'split', scene: S.PimsScene, src: 'instructions/10 · decisions 16, 17, 18' },

  { k: '05 · Evolution', h: 'The work moved to where real input met the system', layout: 'split', scene: C.CommitsTable, src: 'git log · etim-requirements-change.md' },
  { k: '05 · Revised on evidence', h: 'The novelty gate was refusing real products', p: 'Out-of-catalog text never scored above 0.739. At 0.80 the gate refused 14 to 17% of real records.', layout: 'split', scene: C.GateLine, src: 'instructions/10 · decision 13 · ML_DEMO_NUMBERS §2' },
  { k: '05 · What else changed', h: 'Plans that met the evidence', layout: 'ruled',
    rows: [['ETIM', 'From “predict attributes” to “classify into a standard”', 'spec 1.1 → 1.4'], ['Platform', 'App Service and Azure SQL → Container Apps and PostgreSQL', 'ADR 0015'], ['Counting', 'Accuracy per product and attribute; per-row figure printed beside it', '83.3% ceiling'], ['Missing values', '“Not in document” became an answer, reviewed last', 'Nov 19']] },

  { k: '06 · Reflection', h: 'What we now know about engineering software', layout: 'ruled',
    rows: [['Measure on the real input, early', 'Catalog text and datasheets told different stories', '96 vs 39%'], ['Agree contracts before building parts', 'The late container split cost little', 'ADR 0021'], ['Say “not met” with the evidence', 'It kept the client’s trust and our thresholds honest', '0.85 kept'], ['Write decisions down as they happen', 'eParts can change a setting knowing what it protects', '21 ADRs']] },
  { k: '06 · Reflection on AI', h: 'AI made code cheap. Review and measurement became the bottleneck.', layout: 'ruled',
    rows: [['Helped', 'Speed and breadth; readers handle supplier wording rules can’t', '477 commits, Nov'], ['Hurt', 'Confident, wrong artifacts: a headline number, stale docs', '46.5 → 28.3%'], ['We keep', 'Separate the builder from the judge', 'gates + audits']] },
  { k: '06 · For the next cohort', h: 'Three recommendations', layout: 'ruled',
    rows: [['Get the client’s real input in month one'], ['Freeze the contracts between parts first'], ['Let AI build. Never let it grade its own work.']] },
  { k: '', layout: 'close' },
]

function Cover({ close }: { close?: boolean }) {
  return (
    <div className="cv">
      <div className="cv-top">Carnegie Mellon University · Master of Software Engineering · Studio</div>
      <div className="cv-main">
        <div className="cv-partner">{close ? 'Thank you' : <>CMU <span>×</span> eParts</>}</div>
        <div className="cv-title">{close ? 'Questions and discussion' : 'From supplier datasheets to a reviewed product catalog'}</div>
      </div>
      <hr className="cv-rule" />
      <div className="cv-team">{TEAM.map((n, i) => <span key={i}>{n}</span>)}</div>
      <div className="cv-foot"><span>End of project presentation</span><span>December 10, 2026</span></div>
    </div>
  )
}

function Ruled({ rows }: { rows: Row[] }) {
  return (
    <div className="rl">
      {rows.map(([a, b, c], i) => (
        <div key={i} className="rl-r" style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
          <span className="rl-n">{String(i + 1).padStart(2, '0')}</span>
          <span className="rl-a">{a}</span>
          <span className="rl-b">{b}</span>
          <span className="rl-c">{c}</span>
        </div>
      ))}
    </div>
  )
}

function Deck() {
  const [i, setI] = useState(() => Math.max(0, Math.min(SLIDES.length - 1, (+location.hash.slice(1) || 1) - 1)))
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const fit = () => setScale(Math.min(innerWidth / 1920, innerHeight / 1080))
    const key = (e: KeyboardEvent) => {
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) setI(n => Math.min(SLIDES.length - 1, n + 1))
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) setI(n => Math.max(0, n - 1))
      else if (e.key === 'f') document.documentElement.requestFullscreen?.()
    }
    fit()
    addEventListener('resize', fit)
    addEventListener('keydown', key)
    return () => { removeEventListener('resize', fit); removeEventListener('keydown', key) }
  }, [])
  useEffect(() => history.replaceState(null, '', `#${i + 1}`), [i])
  const s = SLIDES[i]!
  const Scene = s.scene
  return (
    <div className="dk-root">
      <div className="dk-canvas" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {/* keyed so the slide, its reveal and its scene start fresh on arrival */}
        <section key={i} className="dk-slide" data-layout={s.layout}>
          {s.layout === 'cover' || s.layout === 'close' ? <Cover close={s.layout === 'close'} /> : (
            <>
              <div className="dk-copy">
                <div className="dk-k">{s.k}</div>
                <h1 className="dk-h">{s.h}</h1>
                {s.p && <p className="dk-p">{s.p}</p>}
              </div>
              {s.rows && <Ruled rows={s.rows} />}
              {Scene && <div className="dk-scene"><Scene /></div>}
              {s.src && <div className="dk-src">{s.src}</div>}
              <div className="dk-pg">{String(i + 1).padStart(2, '0')}</div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Deck />)
