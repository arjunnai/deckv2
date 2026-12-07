import { chromium } from 'playwright-core'
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
const fs = await import('fs'); const path = fs.existsSync(exe) ? exe : undefined
const b = await chromium.launch({ executablePath: path ?? (process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-mac/headless_shell') })
const [from, to, wait] = process.argv.slice(2).map(Number)
// ponytail: all slides in parallel pages, one wait total
await Promise.all(Array.from({ length: to - from + 1 }, async (_, k) => {
  const n = from + k, p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  await p.goto(`http://localhost:4317/#${n}`)
  await p.waitForTimeout(wait)
  await p.screenshot({ path: `${process.env.SP}/s${n}.png` })
}))
await b.close()
