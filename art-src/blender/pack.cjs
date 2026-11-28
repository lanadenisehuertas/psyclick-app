// usage: node pack.cjs <laptop|monitor>
// Crops renders to their shared alpha bounds, writes webp into public/art, and
// prints the screen rectangle as percent of the cropped image.
const path = require('path')
const fs = require('fs')
const sharp = require(path.join('D:/psyclick-repo/psyclick-app/node_modules/sharp'))
const S = __dirname
const PUB = 'D:/psyclick-repo/psyclick-app/public/art'
const mode = process.argv[2]

async function bounds(files) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1
  for (const f of files) {
    const { data, info } = await sharp(f).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true })
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[y * info.width + x] > 6) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
        }
      }
    }
  }
  return { x0, y0, x1, y1 }
}

;(async () => {
  const meta = JSON.parse(fs.readFileSync(path.join(S, mode === 'laptop' ? 'screen.json' : 'monitor.json'), 'utf8'))
  const [W, H] = meta.res
  const files =
    mode === 'laptop'
      ? fs.readdirSync(path.join(S, process.env.FRAMES || 'frames')).filter((f) => f.endsWith('.png')).sort().map((f) => path.join(S, process.env.FRAMES || 'frames', f))
      : [path.join(S, 'monitor.png')]
  const b = await bounds(files)
  const m = Math.round(W * 0.015)
  const left = process.env.NOCROP ? 0 : Math.max(0, b.x0 - m), top = process.env.NOCROP ? 0 : Math.max(0, b.y0 - m)
  const right = process.env.NOCROP ? W : Math.min(W, b.x1 + m + 1), bottom = process.env.NOCROP ? H : Math.min(H, b.y1 + m + 1)
  // even width/height for clean scaling
  const cw = (right - left) & ~1, ch = (bottom - top) & ~1
  const outDir = mode === 'laptop' ? path.join(PUB, 'laptop') : PUB
  fs.mkdirSync(outDir, { recursive: true })
  let bytes = 0
  for (let i = 0; i < files.length; i++) {
    const out = mode === 'laptop' ? path.join(outDir, `f${String(i).padStart(3, '0')}.webp`) : path.join(PUB, 'monitor.webp')
    const tw = mode === 'laptop' ? Math.min(cw, 1400) : Math.min(cw, 1800)
    await sharp(files[i]).extract({ left, top, width: cw, height: ch }).resize({ width: tw }).webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(out)
    bytes += fs.statSync(out).size
  }
  const tw = mode === 'laptop' ? Math.min(cw, 1400) : Math.min(cw, 1800)
  const th = Math.round((ch * tw) / cw)
  const [tl, , br] = meta.screen
  const pct = (v) => Math.round(v * 100000) / 1000
  const screen = {
    l: pct((tl[0] * W - left) / cw),
    t: pct((tl[1] * H - top) / ch),
    w: pct(((br[0] - tl[0]) * W) / cw),
    h: pct(((br[1] - tl[1]) * H) / ch),
  }
  console.log(JSON.stringify({ mode, frames: files.length, w: tw, h: th, screen, crop: { left, top, cw, ch }, kb: Math.round(bytes / 1024) }))
})()
