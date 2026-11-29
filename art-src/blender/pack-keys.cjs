// usage: node pack-keys.cjs   Converts keys/k0000.png ... to public/art/keys/k000.webp
const path = require('path'), fs = require('fs')
const sharp = require(path.join(__dirname, '../../node_modules/sharp'))
const IN = path.join(__dirname, 'keys'), OUT = path.join(__dirname, '../../public/art/keys')
fs.mkdirSync(OUT, { recursive: true })
;(async () => {
  let n = 0, bytes = 0
  for (const f of fs.readdirSync(IN).filter((f) => /^k\d+\.png$/.test(f)).sort()) {
    const i = parseInt(f.slice(1), 10)
    const out = path.join(OUT, `k${String(i).padStart(3, '0')}.webp`)
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(path.join(IN, f)).mtimeMs) { bytes += fs.statSync(out).size; n++; continue }
    await sharp(path.join(IN, f)).resize(1440, 900).webp({ quality: 70, effort: 5 }).toFile(out)
    bytes += fs.statSync(out).size; n++
  }
  console.log(n, 'frames', (bytes / 1024 / 1024).toFixed(2), 'MB')
})()
