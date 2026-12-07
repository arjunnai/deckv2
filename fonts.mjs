import { chromium } from 'playwright-core'
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
const b = await chromium.launch({ executablePath: exe })
const out = await Promise.all(Array.from({ length: 21 }, async (_, k) => {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  await p.goto(`http://localhost:4317/#${k + 1}`); await p.waitForTimeout(6000)
  // rendered size = computed font-size × every ancestor's scale; measure the text's own glyph box height via a scale probe
  const r = await p.evaluate(() => {
    const seen = {}
    for (const el of document.querySelectorAll('.dk-canvas *')) {
      const t = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ')
      if (!t) continue
      const fs = parseFloat(getComputedStyle(el).fontSize)
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : undefined)
      let s = 1, e = el
      while (e) { const tr = getComputedStyle(e).transform; if (tr && tr !== 'none') s *= new DOMMatrixReadOnly(tr).a; e = e.parentElement }
      const px = Math.round(fs * s * 10) / 10
      if (!seen[px] ) seen[px] = t.slice(0, 40)
    }
    return seen
  })
  const min = Math.min(...Object.keys(r).map(Number))
  return `${k + 1}: min ${min}px "${r[min]}"`
}))
console.log(out.join('\n')); await b.close()
