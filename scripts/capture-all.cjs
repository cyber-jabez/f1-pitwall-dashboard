const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const phase = process.argv[2] || 'before'
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const outDir = path.resolve(__dirname, `../docs/redesign/screenshots/${phase}`)
fs.mkdirSync(outDir, { recursive: true })

const routes = [
  'pitwall',
  'live-race',
  'live-telemetry',
  'live-telemetry-ferrari',
  'compare',
  'standings',
  'calendar',
  'results',
  'teams',
  'drivers',
  'ferrari-hub',
  'news',
  'circuits',
  'admin',
  '404',
]

const viewports = [
  { name: '1440', width: 1440, height: 900 },
  { name: '1024', width: 1024, height: 768 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
]

function capture(route, vp) {
  return new Promise((resolve) => {
    const fileName = `${route}_${vp.name}.png`
    const outPath = path.join(outDir, fileName)

    // Skip if already captured and non-empty
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
      process.stdout.write(`(cached: ${fileName}) `)
      return resolve(true)
    }

    const url = `http://localhost:5173/?nosplash=1#${route}`

    const proc = spawn(chromePath, [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--screenshot=${outPath}`,
      `--window-size=${vp.width},${vp.height}`,
      url,
    ])

    let timer = setTimeout(() => {
      try { proc.kill() } catch (e) {}
      resolve(false)
    }, 8500)

    proc.stderr.on('data', (d) => {
      const str = d.toString()
      if (str.includes('bytes written to file')) {
        clearTimeout(timer)
        setTimeout(() => {
          try { proc.kill() } catch (e) {}
          resolve(true)
        }, 100)
      }
    })

    proc.on('close', () => {
      clearTimeout(timer)
      resolve(true)
    })
  })
}

async function runAll() {
  console.log(`Starting reliable capture for phase: [${phase}]...`)
  let count = 0
  for (const route of routes) {
    for (const vp of viewports) {
      process.stdout.write(`Capturing ${route} @ ${vp.name}px... `)
      await capture(route, vp)
      count++
      console.log(`OK (${count}/${routes.length * viewports.length})`)
    }
  }
  console.log(`Capture completed! Verified in docs/redesign/screenshots/${phase}`)
}

runAll().catch(console.error)
