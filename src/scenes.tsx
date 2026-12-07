import type { ReactNode } from 'react'
import { Badge, Bar, Button, Caret, Chart, Check, Code, Collapse, Count, Meter, Prompt, Segmented, Spinner, Stage, States, Window, type Act } from './kit'

// Every scene: dark theme, cream accent, drawn at ~640 wide and scaled up by
// the slide (fill), so 13 to 15px UI text lands at 19 to 22px on the slide.
export const look = { theme: 'dark' as const, accent: '#efe8d8', fill: true, tokens: { '--ss-success': '#7fb685', '--ss-success-text': '#9fcfa4', '--ss-success-soft': '#7fb68522', '--ss-warning': '#e0a43a', '--ss-warning-text': '#ecbb63', '--ss-warning-soft': '#e0a43a22' } }
const pct = (n: number) => n.toFixed(1)

function Nav({ active = 0, n = 5 }: { active?: number; n?: number }) {
  return (
    <nav className="sc-side">
      {[70, 54, 82, 60, 66].slice(0, n).map((w, i) => (
        <span key={i} className="sc-nav" data-on={i === active || undefined}>
          <Bar w={12} h={12} r={3} tone={i === active ? 4 : 2} />
          <Bar w={w} h={7} tone={i === active ? 4 : 2} />
        </span>
      ))}
    </nav>
  )
}

/* ───────────── 1. Pipeline console: a PDF moves through eight steps ───────────── */

const STEPS = ['Uploaded', 'Queued', 'OCR and extraction', 'Validated and stored', 'Sent to ML', 'ML predicted', 'ETIM mapped', 'PIMS staging']
type P = { step: number; open: boolean }
async function pipelineScript(a: Act<P>) {
  await a.wait(500)
  a.set({ open: true })
  await a.wait(700)
  for (let i = 1; i <= STEPS.length; i++) {
    a.set({ step: i })
    await a.wait(i === 3 || i === 6 ? 1300 : 650)
  }
  await a.wait(2600)
  a.set({ open: false })
  await a.wait(800)
  await a.snap({ step: 0 })
}
export function PipelineScene() {
  return (
    <Stage<P> width={640} height={500} {...look} initial={{ step: 0, open: false }} poster={{ step: 8, open: true }} script={pipelineScript} className="sc">
      {(s, rect) => (
        <>
        <Window title="Pipeline" className="sc-win">
          <div className="sc-body">
            <div className="sc-drop">
              <Bar w={16} h={16} r={4} tone={2} />
              <span>Drop datasheet PDFs</span>
              <span className="sc-dim">valve_datasheets_v1</span>
            </div>
            <Collapse open={s.open} reveal="drop">
              <div className="pp-card">
                <div className="pp-head">
                  <span className="pp-pdf">PDF</span>
                  <span className="pp-name">valve-datasheet.pdf</span>
                  <Badge tone={s.step >= 8 ? 'success' : 'neutral'} className="pp-badge">
                    <States value={s.step >= 8 ? 'done' : 'run'} align="start" states={{ run: <>{s.step === 0 ? 'Uploading' : STEPS[Math.min(s.step, 8) - 1]}</>, done: <>4 products · done</> }} />
                  </Badge>
                </div>
                <ol className="pp-steps">
                  {STEPS.map((t, i) => (
                    <li key={t} data-target={`st${i + 1}`} data-state={s.step > i + 1 || (s.step === 8 && i === 7) ? 'done' : s.step === i + 1 ? 'run' : undefined}>
                      <span className="pp-mark">
                        <Check on={s.step > i + 1 || (s.step === 8 && i === 7)} pending={s.step === i + 1 && i !== 7} size={18} />
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Collapse>
            {[0, 1].map(i => (
              <div key={i} className="pp-card pp-card--old">
                <div className="pp-head">
                  <Bar w={30} h={18} r={4} tone={2} />
                  <Bar w={[190, 150][i]} h={8} tone={2} />
                  <Bar w={88} h={20} r={10} tone={1} />
                </div>
              </div>
            ))}
          </div>
        </Window>
        {/* the PDF itself travels to whichever step is running */}
        {(() => {
          const r = s.open && s.step > 0 ? rect(`st${Math.min(s.step, 8)}`) : null
          return <span className="pp-fly" data-on={!!r || undefined} style={r ? { transform: `translate(${r.x + r.width - 52}px, ${r.y + r.height / 2 - 15}px)` } : undefined}>PDF</span>
        })()}
        </>
      )}
    </Stage>
  )
}

/* ───────────── 2. Datasheet to record: 62% of values are not in the document ───────────── */

const ATTRS: { k: string; v: string | null }[] = [
  { k: 'Coil voltage', v: '24 VDC' },
  { k: 'Body material', v: 'Brass' },
  { k: 'Pipe size', v: null },
  { k: 'Seal material', v: null },
  { k: 'Max. pressure', v: '150 psi' },
  { k: 'Certification', v: null },
  { k: 'Response time', v: null },
  { k: 'Enclosure', v: null },
]
// The paper's rows, and the record field each one lands in
const SRC: Record<number, string> = { 0: 'Voltage', 1: 'Body', 4: 'Pressure' }
type D = { n: number; tally: boolean; fi: number; fp: number }
async function datasheetScript(a: Act<D>) {
  await a.wait(900)
  for (let i = 0; i < ATTRS.length; i++) {
    if (ATTRS[i]!.v) {
      // the value lifts off the supplier's row, then travels into its field
      a.put({ fi: i, fp: 0 })
      await a.wait(380)
      a.put({ fp: 1 })
      await a.wait(720)
      a.set({ n: i + 1, fi: -1 })
      await a.wait(200)
    } else {
      a.set({ n: i + 1 })
      await a.wait(420)
    }
  }
  await a.wait(300)
  a.set({ tally: true })
  await a.wait(3800)
  await a.snap({ n: 0, tally: false, fi: -1, fp: 0 })
}
export function DatasheetScene() {
  return (
    <Stage<D> width={640} height={500} {...look} initial={{ n: 0, tally: false, fi: -1, fp: 0 }} poster={{ n: 8, tally: true, fi: -1, fp: 0 }} script={datasheetScript} className="sc">
      {(s, rect) => (
        <div className="ds">
          <div className="ds-paper">
            <div className="ds-title">Supplier datasheet</div>
            <div className="ds-sub">2-way solenoid valve</div>
            <div className="ds-table">
              {[['Voltage', '24 VDC'], ['Body', 'Brass'], ['Pressure', '150 psi']].map(([k, v]) => (
                <div key={k}><span>{k}</span><b data-target={`src-${k}`}>{v}</b></div>
              ))}
            </div>
            {[220, 190, 230, 160, 210, 120].map((w, i) => <Bar key={i} w={w} h={6} tone={1} className="ds-line" />)}
          </div>
          <Window title="Catalog record" className="ds-win">
            <div className="ds-rec">
              {ATTRS.map((r, i) => (
                <div key={r.k} className="ds-row" data-in={s.n > i || undefined}>
                  <span className="ds-k">{r.k}</span>
                  {r.v ? <span className="ds-v" data-target={`dst-${i}`}>{r.v}</span> : <Badge tone="warning" className="ds-miss">Not in document</Badge>}
                </div>
              ))}
              <div className="ds-tally" data-in={s.tally || undefined}>
                <span className="ds-big">62%</span>
                <span>of catalog values are never stated in the datasheet</span>
              </div>
            </div>
          </Window>
          {(() => {
            const i = s.fi
            if (i < 0) return <span className="ds-fly" />
            const r = rect(s.fp ? `dst-${i}` : `src-${SRC[i]}`)
            return <span className="ds-fly" data-on data-go={s.fp || undefined} style={{ transform: `translate(${r.x + r.width}px, ${r.y + r.height / 2}px) translate(-100%, -50%)` }}>{ATTRS[i]!.v}</span>
          })()}
        </div>
      )}
    </Stage>
  )
}

/* ───────────── 3. Evaluation: catalog text vs real datasheets ───────────── */

const EVAL = [
  { k: 'Product type right', a: 96.0, b: 39.0, t: 92 },
  { k: 'Top value right', a: 90.0, b: 44.3, t: 85 },
  { k: 'Right value in top three', a: 96.9, b: 57.9, t: 95 },
]
type E = { tab: number }
async function evalScript(a: Act<E>) {
  await a.wait(2200)
  await a.move('tab-pdf')
  await a.click('tab-pdf')
  a.set({ tab: 1 })
  await a.wait(4200)
  await a.move('tab-cat')
  await a.click('tab-cat')
  a.set({ tab: 0 })
  await a.wait(1600)
}
export function EvalScene() {
  return (
    <Stage<E> width={640} height={480} {...look} initial={{ tab: 0 }} poster={{ tab: 1 }} script={evalScript} cursor={{ at: { x: 600, y: 420 }, style: 'real' }} className="sc">
      {s => (
        <Window title="Model evaluation" className="sc-win">
          <div className="sc-body">
            <div className="ev-top">
              <Segmented items={['Catalog text', 'Real datasheets']} value={s.tab} targets={['tab-cat', 'tab-pdf']} />
              <span className="sc-dim">{s.tab ? '218 test products' : '12,956 test products'}</span>
            </div>
            {EVAL.map(r => {
              const v = s.tab ? r.b : r.a
              const met = v >= r.t
              return (
                <div key={r.k} className="ev-row">
                  <div className="ev-line">
                    <span>{r.k}</span>
                    <span className="ev-v" data-bad={!met || undefined}><Count value={v} format={pct} />%</span>
                  </div>
                  <div className="ev-meter">
                    <Meter value={v / 100} tone={met ? 'accent' : 'warning'} />
                    <i className="ev-target" style={{ left: `${r.t}%` }} />
                  </div>
                  <span className="sc-dim ev-t">target {r.t}%</span>
                </div>
              )
            })}
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 4. Routing: each value is auto-accepted or sent to review ───────────── */

const VALS = [
  { k: 'Coil voltage', v: '24 VDC', c: 0.97, why: 'rule', auto: true },
  { k: 'Body material', v: 'Brass', c: 0.81, why: 'model', auto: false },
  { k: 'Pipe size', v: '1/2 in', c: 0.84, why: 'siblings', auto: false },
  { k: 'Valve type', v: '2-way', c: 0.92, why: 'part no.', auto: true },
  { k: 'Seal material', v: 'NBR', c: 0.82, why: 'GPT reader', auto: false },
  { k: 'Response time', v: '—', c: 0.45, why: 'not in doc', auto: false },
]
type R = { n: number }
async function routingScript(a: Act<R>) {
  await a.wait(800)
  for (let i = 1; i <= VALS.length; i++) {
    a.set({ n: i })
    await a.wait(700)
  }
  await a.wait(3200)
  await a.snap({ n: 0 })
  await a.wait(300)
}
export function RoutingScene() {
  return (
    <Stage<R> width={640} height={480} {...look} initial={{ n: 0 }} poster={{ n: 6 }} script={routingScript} className="sc">
      {s => {
        const auto = VALS.slice(0, s.n).filter(v => v.auto).length
        return (
          <Window title="ML prediction · one product" className="sc-win">
            <div className="sc-body rt">
              <div className="rt-head"><span>Attribute</span><span>Value</span><span>Source</span><span>Conf.</span><span>Route</span></div>
              {VALS.map((r, i) => (
                <div key={r.k} className="rt-row" data-in={s.n > i || undefined}>
                  <span>{r.k}</span>
                  <b>{r.v}</b>
                  <span className="sc-dim">{r.why}</span>
                  <span className="rt-c" data-hi={r.c >= 0.85 || undefined}>{r.c.toFixed(2)}</span>
                  <Badge tone={r.auto ? 'success' : 'warning'}>{r.auto ? 'Auto-accept' : 'Review'}</Badge>
                </div>
              ))}
              <div className="rt-foot">
                <span>Auto line <b>0.85</b>, backed by a rule or exact part number</span>
                <span><Count value={auto} /> auto · <Count value={s.n - auto} /> to a person</span>
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}

/* ───────────── 5. Quality gates in a terminal ───────────── */

const GATES = [
  ['uv run ruff check src tests', 'All checks passed'],
  ['uv run mypy --strict src/', 'Success: no issues in 220 source files'],
  ['uv run lint-imports', '10 contracts kept, 0 broken'],
  ['uv run pytest tests/unit -q', '3,927 passed in 42.88s'],
] as const
type T = { n: number; done: number }
async function termScript(a: Act<T>) {
  await a.wait(500)
  for (let i = 1; i <= GATES.length; i++) {
    a.set({ n: i })
    await a.wait(i === 4 ? 1500 : 800)
    a.set({ done: i })
    await a.wait(350)
  }
  await a.wait(3200)
  await a.snap({ n: 0, done: 0 })
}
export function GatesScene() {
  return (
    <Stage<T> width={640} height={460} {...look} initial={{ n: 0, done: 0 }} poster={{ n: 4, done: 4 }} script={termScript} className="sc">
      {s => (
        <Window chrome="terminal" title="e2e-ocr-ing — every pull request" className="sc-win tm">
          {GATES.map(([cmd, out], i) => (
            <div key={cmd} className="tm-block" data-in={s.n > i || undefined}>
              <Prompt path="~/e2e-ocr-ing">{cmd}</Prompt>
              <div className={s.done > i ? 'ok' : 'dim'}>{s.done > i ? `✓ ${out}` : <><Spinner size={10} /> running</>}</div>
            </div>
          ))}
          <div className="tm-block" data-in={s.done >= 4 || undefined}>
            <div className="dim">mutation score on routing logic: <span className="ok">0.931</span></div>
            <Prompt path="~/e2e-ocr-ing"><Caret /></Prompt>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 6. Review queue: a reviewer picks a suggestion ───────────── */

type V = { pick: number; pick2: number; decided: number }
async function reviewScript(a: Act<V>) {
  await a.wait(1200)
  await a.move('s-brass')
  await a.click('s-brass')
  a.set({ pick: 1, decided: 4 })
  await a.wait(900)
  await a.move('s-half')
  await a.click('s-half')
  a.set({ pick2: 1, decided: 5 })
  await a.wait(3000)
  await a.snap({ pick: 0, pick2: 0, decided: 3 })
}
function Sug({ on, t, name, src }: { on: boolean; t: string; name?: string; src?: string }) {
  return <span className="rv-s" data-on={on || undefined} data-target={name} data-cursor="pointer">{t}{src && <i>{src}</i>}</span>
}
export function ReviewScene() {
  return (
    <Stage<V> width={640} height={480} {...look} initial={{ pick: 0, pick2: 0, decided: 3 }} poster={{ pick: 1, pick2: 1, decided: 5 }} script={reviewScript} cursor={{ at: { x: 640, y: 440 }, style: 'real' }} className="sc">
      {s => (
        <Window title="Review" className="sc-win">
          <div className="sc-body">
            <div className="rv-top">
              <b>Solenoid valve · newest first</b>
              <span className="sc-dim"><Count value={s.decided} /> of 7 decided</span>
            </div>
            <div className="rv-row">
              <span>Body material</span>
              <div className="rv-sugs"><Sug on={!!s.pick} t="Brass" name="s-brass" src="model" /><Sug on={false} t="Stainless" /><Sug on={false} t="Bronze" /></div>
            </div>
            <div className="rv-row">
              <span>Pipe size</span>
              <div className="rv-sugs"><Sug on={!!s.pick2} t="1/2 in" name="s-half" src="siblings" /><Sug on={false} t="3/4 in" /><Sug on={false} t="1 in" /></div>
            </div>
            <div className="rv-row">
              <span>Seal material</span>
              <div className="rv-sugs"><Sug on={false} t="NBR" src="GPT reader" /><Sug on={false} t="FKM" /><Sug on={false} t="EPDM" /></div>
            </div>
            <div className="rv-row rv-row--gap">
              <span>Response time</span>
              <Badge tone="warning">Not in document · fill from your knowledge</Badge>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 7. Agent PR with independent checks ───────────── */

const CHECKS = ['Agent reads AGENTS.md rules first', 'services/ml/ untouched', 'ruff · mypy --strict', 'Import contracts (10)', 'Unit and contract tests', 'A person reviews the diff']
type C = { n: number; fail: boolean }
async function prScript(a: Act<C>) {
  await a.wait(700)
  for (let i = 1; i <= CHECKS.length; i++) {
    a.set({ n: i })
    await a.wait(i === 6 ? 1200 : 600)
  }
  a.set({ fail: true })
  await a.wait(3600)
  await a.snap({ n: 0, fail: false })
}
export function PRScene() {
  return (
    <Stage<C> width={640} height={480} {...look} initial={{ n: 0, fail: false }} poster={{ n: 6, fail: true }} script={prScript} className="sc">
      {s => (
        <Window url="github.com/eParts-Services/e2e-ocr-ing/pull/160" className="sc-win">
          <div className="sc-body pr">
            <div className="pr-title">Fix PIMS sweep retries, failed-attempt state and starvation</div>
            <div className="pr-meta"><Badge tone="accent">Open</Badge><span className="sc-dim">written with a coding agent · reviewed by a person</span></div>
            <div className="pr-checks">
              {CHECKS.map((c, i) => {
                const bad = false
                return (
                  <div key={c} className="pr-check" data-in={s.n > i || undefined}>
                    <span className="pr-mark" data-bad={bad || undefined}>{bad ? '✕' : <Check on={s.n > i + 1 || (i === 5 && s.fail)} pending={s.n === i + 1 && !s.fail} size={18} />}</span>
                    <span>{c}</span>
                    <span className="sc-dim pr-r">{s.n > i + 1 || (i === 5 && s.fail) ? (i === 5 ? 'approved' : 'passed') : ''}</span>
                  </div>
                )
              })}
            </div>
            <div className="pr-foot" data-in={s.fail || undefined}>
              <Button variant="primary">Merge</Button>
              <span className="sc-dim">The agent writes; the gates and a person judge</span>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 8. The scorer audit: 46.5% to 28.3% ───────────── */

const CAUSES = [
  { k: 'Products collapsed by the scorer', v: 82.5 },
  { k: 'Label mismatch', v: 10.0 },
  { k: 'Several facts in one value', v: 5.0 },
  { k: 'Fact really missing', v: 0.0 },
]
type A2 = { n: number; fixed: boolean }
async function auditScript(a: Act<A2>) {
  await a.wait(1400)
  for (let i = 1; i <= CAUSES.length; i++) {
    a.set({ n: i })
    await a.wait(600)
  }
  await a.wait(600)
  a.set({ fixed: true })
  await a.wait(3800)
  await a.snap({ n: 0, fixed: false })
}
export function AuditScene() {
  return (
    <Stage<A2> width={640} height={480} {...look} initial={{ n: 0, fixed: false }} poster={{ n: 4, fixed: true }} script={auditScript} className="sc">
      {s => (
        <Window title="BLIND_SCORE_2026-11-13.md" className="sc-win">
          <div className="sc-body au">
            <div className="au-label">Blind OCR error, headline</div>
            <div className="au-big" data-fixed={s.fixed || undefined}><Count value={s.fixed ? 28.3 : 46.5} format={pct} duration={1100} />%</div>
            <div className="au-note">
              <Badge tone={s.fixed ? 'success' : 'danger'}>
                <States value={s.fixed ? 'b' : 'a'} align="start" states={{ a: 'Scorer output, unaudited', b: 'Re-scored, 46.5% withdrawn' }} />
              </Badge>
            </div>
            <div className="au-sub">Audit: 40 of 817 “missing” flags, fixed seed</div>
            {CAUSES.map((c, i) => (
              <div key={c.k} className="au-row" data-in={s.n > i || undefined}>
                <span>{c.k}</span>
                <Meter value={s.n > i ? c.v / 100 : 0} tone={i === 0 ? 'warning' : 'ink'} />
                <span className="au-v">{c.v.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 9. Decision 1: the frozen handoff contract ───────────── */

type K = { n: number }
async function contractScript(a: Act<K>) {
  for (let i = 1; i <= 5; i++) {
    await a.wait(900)
    a.set({ n: i })
  }
  await a.wait(3400)
  await a.snap({ n: 0 })
}
export function ContractScene() {
  return (
    <Stage<K> width={640} height={500} {...look} initial={{ n: 0 }} poster={{ n: 5 }} script={contractScript} className="sc">
      {s => (
        <div className="ct">
          <Window title="docs/extraction_handoff_spec.md" className="sc-win ct-spec">
            <Code
              start={12}
              lines={[
                '## ExtractedInputRecord (frozen)',
                { text: 'spec_version: "1.1"', kind: 'del' },
                { text: 'spec_version: "1.2"', kind: 'add' },
                'record_id, document_id, rid',
                { text: 'delivery_key, body_fingerprint', kind: 'add' },
                'header: Idempotency-Key',
              ]}
            />
          </Window>
          <Window chrome="terminal" title="ingestion → ml" className="sc-win ct-term">
            <div className="tm-block" data-in={s.n >= 1 || undefined}><Prompt path="ingest">POST /predict · key 7f3a… · body v1.2</Prompt></div>
            <div className="tm-block" data-in={s.n >= 2 || undefined}><div className="ok">200 OK · 14 attributes predicted</div></div>
            <div className="tm-block" data-in={s.n >= 3 || undefined}><Prompt path="ingest">POST /predict · key 7f3a… · body changed</Prompt></div>
            <div className="tm-block" data-in={s.n >= 4 || undefined}><div className="err">409 Conflict · key reused with a different body</div></div>
            <div className="tm-block" data-in={s.n >= 5 || undefined}><div className="dim">import contracts: 10 kept · ML code untouched</div></div>
          </Window>
        </div>
      )}
    </Stage>
  )
}

/* ───────────── 10. Decision 2: the auto-accept line ───────────── */

type L = { line: number }
async function lineScript(a: Act<L>) {
  await a.wait(1600)
  const follow = (at: { x: number }) => {
    const r = a.rect('track')
    a.put({ line: Math.round(50 + Math.max(0, Math.min(1, (at.x - r.x) / r.width)) * 50) })
  }
  await a.move('knob')
  await a.drag('knob-75', follow, { duration: 1300 })
  a.put({ line: 75 })
  await a.wait(3400)
  await a.move('knob')
  await a.drag('knob-85', follow, { duration: 1100 })
  a.put({ line: 85 })
  await a.wait(2200)
}
export function ThresholdScene() {
  return (
    <Stage<L> width={640} height={480} {...look} initial={{ line: 85 }} poster={{ line: 75 }} script={lineScript} cursor={{ at: { x: 640, y: 450 }, style: 'real' }} className="sc">
      {s => {
        const lo = s.line < 80
        return (
          <Window title="thresholds.yaml · auto_accept" className="sc-win">
            <div className="sc-body th">
              <div className="th-top"><span>Auto-accept line</span><b className="th-line">{(s.line / 100).toFixed(2)}</b></div>
              <div className="th-track" data-target="track">
                <i className="th-fill" style={{ width: `${((s.line - 50) / 50) * 100}%` }} />
                <span className="th-knob" data-target="knob" data-cursor="grab" style={{ left: `${((s.line - 50) / 50) * 100}%` }} />
                <span className="th-anchor" data-target="knob-75" style={{ left: '50%' }} />
                <span className="th-anchor" data-target="knob-85" style={{ left: '70%' }} />
                <span className="th-tick" style={{ left: '50%' }}>0.75</span>
                <span className="th-tick" style={{ left: '70%' }}>0.85</span>
              </div>
              <div className="th-grid">
                <div className="th-card"><span className="sc-dim">Catalog text · straight through</span><b><Count value={lo ? 71.7 : 18.1} format={pct} />%</b><span className="ok-t"><Count value={lo ? 99.8 : 100} format={pct} />% right</span></div>
                <div className="th-card" data-bad={lo || undefined}><span className="sc-dim">Real PDFs · straight through</span><States value={lo ? 'a' : 'b'} align="start" states={{ a: <span className="th-st"><b>2.9%</b><span className="bad-t">87% right</span></span>, b: <span className="th-st"><b>Review</b><span className="ok-t">a person decides</span></span> }} /></div>
              </div>
              <div className="th-foot"><Badge tone={lo ? 'danger' : 'success'}><States value={lo ? 'a' : 'b'} align="start" states={{ a: 'Below the 95% promise', b: 'Kept at 0.85' }} /></Badge></div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}

/* ───────────── 11. Decision 3: PIMS staging revision ───────────── */

const PIMS = [
  { sku: 'Exact SKU match', held: false },
  { sku: 'Family datasheet', held: true },
  { sku: 'Exact SKU match ', held: false },
  { sku: 'Part not in PIMS', held: true },
]
type M = { n: number }
async function pimsScript(a: Act<M>) {
  await a.wait(900)
  for (let i = 1; i <= PIMS.length; i++) {
    a.set({ n: i })
    await a.wait(650)
  }
  await a.wait(3600)
  a.set({ n: 0 })
  await a.wait(700)
}
export function PimsScene() {
  return (
    <Stage<M> width={640} height={480} {...look} initial={{ n: 0 }} poster={{ n: 4 }} script={pimsScript} className="sc">
      {s => (
        <Window url="pims-staging · Changes · revision 1905" className="sc-win">
          <div className="sc-body">
            <div className="pm-top">
              <b>Alps Controls · open revision</b>
              <span className="pm-btns"><Button variant="secondary">Reject</Button><Button variant="primary">Mark ready</Button></span>
            </div>
            <div className="sc-dim pm-who">Only a PIMS reviewer marks it ready. The pipeline never does.</div>
            {PIMS.map((p, i) => (
              <Collapse key={p.sku} open={s.n > i} reveal="drop">
                <div className="pm-row">
                  <span className="pm-sku">{p.sku}</span>
                  {p.held ? <Badge tone="warning">Held · sku_not_in_pims</Badge> : <Badge tone="neutral">Sent · unreviewed values marked</Badge>}
                </div>
              </Collapse>
            ))}
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 12. Commits per month ───────────── */

const COMMITS = [3, 61, 0, 34, 162, 477]
type G = { show: boolean }
async function commitsScript(a: Act<G>) {
  await a.wait(500)
  a.set({ show: true })
  await a.wait(9000)
  a.set({ show: false })
  await a.wait(900)
}
export function CommitsScene() {
  return (
    <Stage<G> width={640} height={460} {...look} initial={{ show: false }} poster={{ show: true }} script={commitsScript} className="sc">
      {s => (
        <Window title="Insights · commits per month" className="sc-win">
          <div className="sc-body cm">
            <div className="cm-top"><b><Count value={s.show ? 738 : 0} duration={1400} /></b><span className="sc-dim">commits, June to December 2026</span></div>
            <Chart kind="bars" data={COMMITS} width={560} height={250} show={s.show} max={500} />
            <div className="cm-x">{['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map(m => <span key={m}>{m}</span>)}</div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 13. Novelty gate 0.80 → 0.77 ───────────── */

type N = { at: number }
async function gateScript(a: Act<N>) {
  await a.wait(2000)
  a.set({ at: 77 })
  await a.wait(6000)
  a.set({ at: 80 })
  await a.wait(1400)
}
export function GateScene() {
  return (
    <Stage<N> width={640} height={420} {...look} initial={{ at: 80 }} poster={{ at: 77 }} script={gateScript} className="sc">
      {s => {
        const low = s.at === 77
        return (
          <Window title="Novelty gate · similarity" className="sc-win">
            <div className="sc-body ng">
              <div className="ng-axis">
                <span className="ng-zone" style={{ width: `${(s.at - 60) * 3.5}%` }}>refused as unknown</span>
                <i className="ng-mark" style={{ left: `${(73.9 - 60) * 3.5}%` }}><em>out-of-catalog max 0.739</em></i>
                <i className="ng-gate" style={{ left: `${(s.at - 60) * 3.5}%` }}><em>gate <Count value={s.at / 100} format={n => n.toFixed(2)} /></em></i>
              </div>
              <div className="ng-stat">
                <span>Real datasheet records refused</span>
                <b data-bad={!low || undefined}>{low ? <>6.0%</> : <>14 to 17%</>}</b>
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}

export type SceneEl = () => ReactNode
