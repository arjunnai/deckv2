import { Count, Field, Stage, Window, type Act } from './kit'
import { look } from './scenes'

// Scenes that illustrate a claim or a decision, not a screen: no window, no
// chrome. Graphite ground, warm-white type, fine rules, aligned numerals;
// amber only for a value that needs a person, red only for an error.
const pct = (n: number) => n.toFixed(1)

/* ───────── Slide 4: the gap, at one scale ───────── */

const GAP = [
  { k: 'Catalog text', n: '12,956 held-out products', v: 96.0, rows: [90.0, 96.9] },
  { k: 'Real datasheets', n: '218 held-out products', v: 39.0, rows: [44.3, 57.9] },
]
type G = { on: boolean }
async function gapScript(a: Act<G>) {
  await a.wait(500)
  a.set({ on: true })
  await a.wait(8000)
  a.set({ on: false })
  await a.wait(1000)
}
export function GapScene() {
  return (
    <Stage<G> width={1100} height={400} {...look} initial={{ on: false }} poster={{ on: true }} script={gapScript} className="sc cx">
      {s => (
        <div className="gp">
          {GAP.map((g, i) => (
            <div key={g.k} className="gp-col" data-low={i === 1 || undefined}>
              <div className="gp-bar"><i style={{ height: s.on ? `${g.v}%` : 0, transitionDelay: `${i * 0.35}s` }} /></div>
              <div className="gp-copy">
                <div className="gp-big"><Count value={s.on ? g.v : 0} format={pct} duration={1200} />%</div>
                <div className="gp-k">{g.k}</div>
                <div className="gp-n">{g.n}</div>
                <div className="gp-rows">
                  <div><span>Product type right</span><b>{pct(g.v)}%</b></div>
                  <div><span>Top value right</span><b>{pct(g.rows[0]!)}%</b></div>
                  <div><span>Right value in top three</span><b>{pct(g.rows[1]!)}%</b></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Stage>
  )
}

/* ───────── Slide 9: the reviewer supplies a missing value ───────── */

const TYPED = 'IP65'
type V = { typed: string; focus: boolean; saved: boolean }
async function reviewScript(a: Act<V>) {
  await a.wait(1400)
  await a.move('gap-field')
  await a.click('gap-field')
  a.set({ focus: true })
  for (let k = 1; k <= TYPED.length; k++) {
    await a.wait(110)
    a.put({ typed: TYPED.slice(0, k) })
  }
  await a.wait(500)
  await a.move('gap-save')
  await a.click('gap-save')
  a.set({ saved: true, focus: false })
  await a.wait(3400)
  await a.snap({ typed: '', saved: false, focus: false })
}
export function ReviewWide() {
  return (
    <Stage<V> width={1100} height={430} {...look} initial={{ typed: '', focus: false, saved: false }} poster={{ typed: TYPED, focus: false, saved: true }} script={reviewScript} cursor={{ at: { x: 1000, y: 400 }, style: 'real' }} className="sc">
      {s => (
        <Window title="Review · newest first" className="sc-win rw">
          <div className="rw-body">
            <div className="rw-row rw-done"><span>Body material</span><b>Brass</b><em>accepted · model suggestion</em></div>
            <div className="rw-row rw-done"><span>Pipe size</span><b>1/2 in</b><em>accepted · catalog siblings</em></div>
            <div className="rw-gap" data-saved={s.saved || undefined}>
              <div className="rw-gap-head">
                <span className="rw-attr">Enclosure rating</span>
                <span className="rw-flag">{s.saved ? 'Filled by reviewer' : 'Not in document'}</span>
              </div>
              <div className="rw-ask">The datasheet never states this. Fill it from your knowledge of the product, or leave it out.</div>
              <div className="rw-input">
                <Field value={s.typed} placeholder="Type the value" focused={s.focus} box={{ 'data-target': 'gap-field', 'data-cursor': 'ibeam' }} className="rw-field" />
                <span className="rw-save" data-target="gap-save" data-cursor="pointer" data-on={s.saved || undefined}>{s.saved ? 'Saved' : 'Save'}</span>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────── Slide 11: the audit, as figures ───────── */

const CAUSES = [
  { k: 'Products collapsed by the scorer', v: 82.5, hi: true },
  { k: 'Label mismatch', v: 10.0 },
  { k: 'Several facts in one value', v: 5.0 },
  { k: 'Different product scope', v: 2.5 },
  { k: 'Fact really missing', v: 0.0 },
]
type A = { n: number; fixed: boolean }
async function auditScript(a: Act<A>) {
  await a.wait(1500)
  for (let i = 1; i <= CAUSES.length; i++) {
    a.set({ n: i })
    await a.wait(420)
  }
  await a.wait(500)
  a.set({ fixed: true })
  await a.wait(4200)
  await a.snap({ n: 0, fixed: false })
}
export function AuditFigures() {
  return (
    <Stage<A> width={640} height={520} {...look} initial={{ n: 0, fixed: false }} poster={{ n: 5, fixed: true }} script={auditScript} className="sc cx">
      {s => (
        <div className="au2">
          <div className="au2-nums">
            <span className="au2-old" data-x={s.fixed || undefined}>46.5%<i /></span>
            <span className="au2-new" data-on={s.fixed || undefined}>28.3%</span>
          </div>
          <div className="au2-cap">{s.fixed ? 'blind OCR error, product scope restored' : 'blind OCR error, as first reported'}</div>
          <div className="rule-table au2-t">
            <div className="rt2-h"><span>40 of 817 “missing” flags, fixed seed</span><span>share</span></div>
            {CAUSES.map((c, i) => (
              <div key={c.k} className="rt2-r" data-in={s.n > i || undefined} data-hi={c.hi || undefined}>
                <span>{c.k}</span><b>{pct(c.v)}%</b>
              </div>
            ))}
          </div>
        </div>
      )}
    </Stage>
  )
}

/* ───────── Slide 12: the contract, as a spec and a log ───────── */

const FIELDS = [
  { f: 'record_id · document_id · rid', a: true, b: true },
  { f: 'raw attribute pairs, units kept', a: true, b: true },
  { f: 'delivery_key', a: false, b: true },
  { f: 'body_fingerprint', a: false, b: true },
]
type K = { n: number }
async function contractScript(a: Act<K>) {
  for (let i = 1; i <= 4; i++) {
    await a.wait(1000)
    a.set({ n: i })
  }
  await a.wait(4000)
  await a.snap({ n: 0 })
}
export function ContractSheet() {
  return (
    <Stage<K> width={640} height={520} {...look} initial={{ n: 0 }} poster={{ n: 4 }} script={contractScript} className="sc cx">
      {s => (
        <div className="cs">
          <div className="rule-table cs-t">
            <div className="rt2-h"><span>ExtractedInputRecord</span><span className="cs-v">1.1</span><span className="cs-v">1.2</span></div>
            {FIELDS.map(f => (
              <div key={f.f} className="rt2-r" data-in>
                <span>{f.f}</span><b className="cs-v">{f.a ? '●' : '–'}</b><b className="cs-v" data-new={!f.a || undefined}>{f.b ? '●' : '–'}</b>
              </div>
            ))}
          </div>
          <div className="cs-log">
            <div data-in={s.n >= 1 || undefined}><span>POST /predict</span><span>key 7f3a · body 1.2</span><b>200</b></div>
            <div data-in={s.n >= 2 || undefined}><span>POST /predict</span><span>key 7f3a · body changed</span><b className="err">409</b></div>
            <div className="cs-why" data-in={s.n >= 3 || undefined}>A reused key with a different body is refused, not silently overwritten.</div>
            <div className="cs-why" data-in={s.n >= 4 || undefined}>Import contracts: 10 kept. ML code untouched by ingestion.</div>
          </div>
        </div>
      )}
    </Stage>
  )
}

/* ───────── Slide 13: the threshold, across the slide ───────── */

// Schematic values along the confidence axis; the marker decides which side
// each falls on. The figures under the line are the measured ones.
const DOTS = [0.52, 0.55, 0.58, 0.6, 0.62, 0.64, 0.66, 0.67, 0.69, 0.7, 0.71, 0.73, 0.74, 0.76, 0.77, 0.78, 0.79, 0.8, 0.81, 0.82, 0.83, 0.84, 0.86, 0.88, 0.9, 0.93, 0.96, 0.98]
const WRONG = new Set([0.76, 0.79, 0.82])
type L = { line: number }
async function lineScript(a: Act<L>) {
  await a.wait(2600)
  for (let v = 85; v >= 75; v--) {
    a.put({ line: v })
    await a.wait(90)
  }
  await a.wait(4600)
  for (let v = 75; v <= 85; v++) {
    a.put({ line: v })
    await a.wait(70)
  }
  await a.wait(1400)
}
const X = (c: number) => ((c - 0.5) / 0.5) * 100
export function ThresholdLine() {
  return (
    <Stage<L> width={1100} height={400} {...look} initial={{ line: 85 }} poster={{ line: 75 }} script={lineScript} className="sc cx">
      {s => {
        const t = s.line / 100
        const lo = s.line <= 76
        return (
          <div className="tl2">
            <div className="tl2-axis">
              <i className="tl2-mark" style={{ left: `${X(t)}%` }}><b>{t.toFixed(2)}</b></i>
              {DOTS.map(d => (
                <span key={d} className="tl2-dot" style={{ left: `${X(d)}%` }} data-auto={d >= t || undefined} data-wrong={(d >= t && WRONG.has(d)) || undefined} />
              ))}
              {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => <em key={v} style={{ left: `${X(v)}%` }}>{v.toFixed(1)}</em>)}
              <span className="tl2-side tl2-l">to a reviewer</span>
              <span className="tl2-side tl2-r">accepted without review</span>
            </div>
            <div className="tl2-read">
              <div><span>Catalog text, straight through</span><b>{lo ? '71.7%' : '18.1%'}</b><em>{lo ? '99.8% right' : '100% right'}</em></div>
              <div data-bad={lo || undefined}><span>Real datasheets, straight through</span><b>{lo ? '2.9%' : 'Reviewed'}</b><em>{lo ? '87% right, below the 95% promise' : 'a person decides'}</em></div>
            </div>
          </div>
        )
      }}
    </Stage>
  )
}

/* ───────── Slide 15: commits, as a ruled table ───────── */

const MONTHS: [string, number, string][] = [['June', 3, 'ML pipeline arrives'], ['July', 61, 'One repo; ETIM change lands'], ['August', 0, ''], ['September', 34, 'Merged pipeline, one CI'], ['October', 162, 'Real datasheets in evaluation'], ['November', 477, 'Deploy, measure, hand over']]
type C = { on: boolean }
async function commitsScript(a: Act<C>) {
  await a.wait(400)
  a.set({ on: true })
  await a.wait(9000)
  a.set({ on: false })
  await a.wait(900)
}
export function CommitsTable() {
  return (
    <Stage<C> width={640} height={460} {...look} initial={{ on: false }} poster={{ on: true }} script={commitsScript} className="sc cx">
      {s => (
        <div className="rule-table ct2">
          <div className="rt2-h"><span>Month</span><span>Commits</span><span /></div>
          {MONTHS.map(([m, n, note], i) => (
            <div key={m} className="rt2-r ct2-r">
              <span>{m}<small>{note}</small></span>
              <b>{n}</b>
              <i style={{ width: s.on ? `${(n / 477) * 100}%` : 0, transitionDelay: `${i * 0.12}s` }} />
            </div>
          ))}
          <div className="rt2-f"><span>Total</span><b><Count value={s.on ? 738 : 0} duration={1400} /></b><span /></div>
        </div>
      )}
    </Stage>
  )
}

/* ───────── Slide 16: the novelty gate ───────── */

type N = { at: number }
async function gateScript(a: Act<N>) {
  await a.wait(2200)
  for (let v = 80; v >= 77; v--) {
    a.put({ at: v })
    await a.wait(220)
  }
  await a.wait(6000)
  a.set({ at: 80 })
  await a.wait(1600)
}
const GX = (v: number) => ((v - 0.7) / 0.15) * 100
export function GateLine() {
  return (
    <Stage<N> width={640} height={340} {...look} initial={{ at: 80 }} poster={{ at: 77 }} script={gateScript} className="sc cx">
      {s => {
        const g = s.at / 100
        return (
          <div className="gl">
            <div className="gl-axis">
              <span className="gl-zone" style={{ width: `${GX(g)}%` }} />
              <i className="gl-ref" style={{ left: `${GX(0.739)}%` }}><em>highest out-of-catalog text · 0.739</em></i>
              <i className="gl-gate" style={{ left: `${GX(g)}%` }}><b>{g.toFixed(2)}</b></i>
              {[0.7, 0.75, 0.8, 0.85].map(v => <em key={v} className="gl-tick" style={{ left: `${GX(v)}%` }}>{v.toFixed(2)}</em>)}
            </div>
            <div className="rule-table gl-t">
              <div className="rt2-r" data-in><span>Real datasheet records refused as unknown</span><b data-bad={s.at === 80 || undefined}>{s.at === 80 ? '14–17%' : s.at === 77 ? '6.0%' : '…'}</b></div>
            </div>
          </div>
        )
      }}
    </Stage>
  )
}
