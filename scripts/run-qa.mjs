import { existsSync, readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('../', import.meta.url))
const require = createRequire(new URL('../package.json', import.meta.url))
const available = readdirSync(project).filter(file => /^qa-.+\.cjs$/.test(file)).sort()
const release = [
  'qa-routes.cjs',
  'qa-finance-amounts.cjs',
  'qa-selection-state.cjs',
  'qa-home-mobile-figma.cjs',
  'qa-brand-transparency.cjs',
  'qa-header-navigation.cjs',
  'qa-header-active.cjs',
  'qa-menu-switch.cjs',
  'qa-used-header-toggle.cjs',
  'qa-disclosure-motion.cjs',
  'qa-gallery-motion.cjs',
  'qa-select-alignment.cjs',
  'qa-release56.cjs',
  'qa-figma-popups.cjs',
  'qa-hero-offer.cjs',
  'qa-customer-reviews.cjs',
  'qa-figma-coverage.cjs',
  'qa-shopping-flow.cjs',
  'qa-mobile-buyer-flow.cjs',
  'qa-not-found.cjs',
]
const args = process.argv.slice(2)
if (args.includes('--help')) {
  console.log('Usage: npm run qa [-- --all | --list | qa-example.cjs ...]')
  process.exit(0)
}
if (args.length === 1 && args[0] === '--list') {
  for (const file of available) console.log(release.includes(file) ? '* '+file : '  '+file)
  process.exit(0)
}
const suites = !args.length ? release : args.length === 1 && args[0] === '--all' ? available : [...new Set(args)]
for (const file of suites) {
  if (!available.includes(file)) {
    console.error('Unknown QA suite: '+file+' (see --list)')
    process.exit(2)
  }
}
const dist = resolve(process.env.QA_DIST || resolve(project,'dist'))
if (!existsSync(resolve(dist,'index.html'))) {
  console.error('Build not found: '+dist+' (run npm run build first)')
  process.exit(2)
}
try {
  require.resolve(process.env.PLAYWRIGHT_MODULE||'playwright')
} catch {
  console.error('Playwright not found. Run npm ci (or set PLAYWRIGHT_MODULE to its absolute module path).')
  process.exit(2)
}
const failed = []
const started = Date.now()
console.log('Offline QA: '+suites.length+' suites against '+dist)
for (const file of suites) {
  const start = Date.now()
  console.log('\n=== '+file+' ===')
  const { status, error, signal } = spawnSync(process.execPath,[resolve(project,file)],{
    cwd:project,
    env:{...process.env,QA_DIST:dist,FORCE_COLOR:'0'},
    stdio:'inherit',
    timeout:240_000,
  })
  const elapsed = ((Date.now()-start)/1000).toFixed(1)
  if (status !== 0 || error) {
    failed.push(file)
    console.error('FAIL '+file+' ('+elapsed+' s): '+(error?.message||signal||'exit '+status))
  } else {
    console.log('PASS '+file+' ('+elapsed+' s)')
  }
}
console.log('\nQA summary: '+(suites.length-failed.length)+' passed, '+failed.length+' failed in '+((Date.now()-started)/1000).toFixed(1)+' s')
if (failed.length) console.error('Failed: '+failed.join(', '))
process.exitCode = failed.length ? 1 : 0
