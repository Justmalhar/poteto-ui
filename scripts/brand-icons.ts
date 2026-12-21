import { writeFile } from "node:fs/promises"
import sharp from "sharp"
import { POTETO_MARK_PATH } from "../src/components/docs/logo"

const shape = `<path fill-rule="evenodd" d="${POTETO_MARK_PATH}"/>`
const svg = (content: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${content}</svg>`
const mark = svg(`<style>path{fill:#2231dd}@media(prefers-color-scheme:dark){path{fill:#8895ff}}</style>${shape}`)
const app = svg(`<rect width="32" height="32" fill="#2231dd"/><g transform="translate(4 4) scale(.75)" fill="white">${shape}</g>`)

await writeFile("src/app/icon.svg", mark + "\n")
const raster = (source: string, size: number) =>
  sharp(Buffer.from(source), { density: 1200 }).resize(size, size).png().toBuffer()

for (const size of [180, 192, 512]) {
  await writeFile(size === 180 ? "src/app/apple-icon.png" : `public/icon-${size}.png`, await raster(app, size))
}

const sizes = [16, 32, 48]
const directory = Buffer.alloc(6 + sizes.length * 16)
directory.writeUInt16LE(1, 2)
directory.writeUInt16LE(sizes.length, 4)
const images: Buffer[] = []
let offset = directory.length
for (const [i, size] of sizes.entries()) {
  const image = await raster(mark, size)
  const entry = 6 + i * 16
  directory[entry] = directory[entry + 1] = size
  directory.writeUInt16LE(1, entry + 4)
  directory.writeUInt16LE(32, entry + 6)
  directory.writeUInt32LE(image.length, entry + 8)
  directory.writeUInt32LE(offset, entry + 12)
  images.push(image)
  offset += image.length
}
await writeFile("src/app/favicon.ico", Buffer.concat([directory, ...images]))
