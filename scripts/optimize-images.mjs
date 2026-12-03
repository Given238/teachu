// Shrinks the PNGs served from public/ to the size they're actually shown at (2x for sharp screens)
// and re-encodes them as palette PNGs. Originals stay in teachu-design/assets/.
// Run: node scripts/optimize-images.mjs

import sharp from 'sharp'
import { statSync } from 'node:fs'

const jobs = [
  // mascot is shown at most ~200px wide
  { src: 'teachu-design/assets/mascot/mascot.png', out: 'public/mascot/mascot.png', resize: { width: 400 } },
  // logo is shown at most 44px tall
  { src: 'teachu-design/assets/logo.png', out: 'public/logo.png', resize: { height: 110 } },
]

for (const j of jobs) {
  const before = statSync(j.out).size
  await sharp(j.src)
    .resize({ ...j.resize, withoutEnlargement: true })
    .png({ palette: true, quality: 90, effort: 10, compressionLevel: 9 })
    .toFile(j.out + '.tmp')
  const { renameSync } = await import('node:fs')
  renameSync(j.out + '.tmp', j.out)
  const meta = await sharp(j.out).metadata()
  console.log(`${j.out}: ${Math.round(before / 1024)} KB -> ${Math.round(statSync(j.out).size / 1024)} KB (${meta.width}x${meta.height})`)
}
