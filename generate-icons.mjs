// generate-icons.mjs
// Gera todos os ícones do app a partir de brand/icon-source.png
//
// USO:
//   npm install --no-save sharp
//   node generate-icons.mjs

import sharp from 'sharp'
import { writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const root = dirname(fileURLToPath(import.meta.url))
const source = join(root, 'brand/icon-source.png')

// Imagem com margem extra em volta. O fundo da própria imagem é estendido e a
// emenda é suavizada, para a borda original não aparecer.
async function padded(scale) {
  const { width: w } = await sharp(source).metadata()
  const pad = Math.round((w / scale - w) / 2)
  const feather = 24
  const background = await sharp(source)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, extendWith: 'copy' })
    .blur(8).png().toBuffer()
  const mask = await sharp(Buffer.from(
    `<svg width="${w}" height="${w}"><rect x="${feather / 2}" y="${feather / 2}" width="${w - feather}" height="${w - feather}" fill="#fff"/></svg>`,
  )).blur(feather / 5).png().toBuffer()
  const art = await sharp(source).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  return sharp(background).composite([{ input: art, left: pad, top: pad }]).removeAlpha().png().toBuffer()
}

const png = (input, size) => sharp(input).resize(size, size).png({ compressionLevel: 9 }).toBuffer()

// Arquivo .ico com PNGs embutidos.
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16
    header.writeUInt8(size, at)
    header.writeUInt8(size, at + 1)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(data.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...images.map(i => i.data)])
}

function save(name, data) {
  writeFileSync(join(root, 'public', name), data)
  console.log(`✓ public/${name} (${Math.round(data.length / 1024)} KB)`)
}

// Ícones "maskable": o Android recorta em círculo, então a arte fica nos 80% centrais.
const safe = await padded(0.8)
const touch = await padded(0.92)

const embedded = (await png(source, 256)).toString('base64')
save('favicon.svg', Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><image width="256" height="256" href="data:image/png;base64,${embedded}"/></svg>\n`))
save('favicon-96x96.png', await png(source, 96))
save('favicon.ico', ico(await Promise.all([16, 32, 48].map(async size => ({ size, data: await png(source, size) })))))
save('apple-touch-icon.png', await png(touch, 180))
save('web-app-manifest-192x192.png', await png(safe, 192))
save('web-app-manifest-512x512.png', await png(safe, 512))
save('icons/apple-touch-icon.png', await png(touch, 180))
save('icons/icon-192.png', await png(touch, 192))
save('icons/icon-512.png', await png(touch, 512))
