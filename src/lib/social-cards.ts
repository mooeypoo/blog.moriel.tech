// Social preview cards (og:image), rendered at build time (ROADMAP D19). Satori lays out the
// text as SVG; sharp places it on the page's cover color, beside its picture when it has one.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { inflateSync } from 'node:zlib'
import type { ImageMetadata } from 'astro'
import satori from 'satori'
import sharp from 'sharp'

export const CARD_WIDTH = 1200
export const CARD_HEIGHT = 630

export interface SocialCard {
  /** Output path under /og/, without extension. */
  path: string
  title: string
  eyebrow?: string
  description?: string
  image?: ImageMetadata | string
  /** The section's cover color; lilac without one. */
  color?: keyof typeof COVERS
}

// The light theme's colors: text and covers from BaseLayout.astro and styles/cover.css.
const INK = '#1c0a20'
const COVERS = { lilac: '#d9c2f5', pink: '#ffb0d3', blue: '#a6e0fb' }

const PADDING = 60
const PICTURE = { width: 520, height: 340, radius: 28 }

export const getCardUrl = (path: string) => `/og/${path}.jpg`

/** Tag names can contain spaces and symbols; card filenames shouldn't. */
export const tagCardPath = (tag: string) => `tags/${tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

/**
 * WOFF is a TrueType font with zlib-compressed tables. Satori's own WOFF support goes through
 * fflate, pinned to a vulnerable version (patched releases break it), so fonts are unwrapped here.
 */
function woffToTtf(woff: Buffer) {
  const tableCount = woff.readUInt16BE(12)
  const tables = Array.from({ length: tableCount }, (_, i) => {
    const entry = 44 + i * 20
    const offset = woff.readUInt32BE(entry + 4)
    const compressedLength = woff.readUInt32BE(entry + 8)
    const length = woff.readUInt32BE(entry + 12)
    const raw = woff.subarray(offset, offset + compressedLength)
    return { tag: woff.readUInt32BE(entry), checksum: woff.readUInt32BE(entry + 16), data: compressedLength < length ? inflateSync(raw) : raw }
  })

  const power = 2 ** Math.floor(Math.log2(tableCount))
  const header = Buffer.alloc(12 + tableCount * 16)
  header.writeUInt32BE(woff.readUInt32BE(4), 0)
  header.writeUInt16BE(tableCount, 4)
  header.writeUInt16BE(power * 16, 6)
  header.writeUInt16BE(Math.log2(power), 8)
  header.writeUInt16BE(tableCount * 16 - power * 16, 10)

  const body: Buffer[] = []
  let offset = header.length
  tables.forEach((table, i) => {
    header.writeUInt32BE(table.tag, 12 + i * 16)
    header.writeUInt32BE(table.checksum, 16 + i * 16)
    header.writeUInt32BE(offset, 20 + i * 16)
    header.writeUInt32BE(table.data.length, 24 + i * 16)
    const padded = Buffer.alloc(Math.ceil(table.data.length / 4) * 4)
    table.data.copy(padded)
    body.push(padded)
    offset += padded.length
  })
  return Buffer.concat([header, ...body])
}

// Build runs from the project root. Satori can't read WOFF2, so these come from @fontsource.
const fontFile = (name: string) => woffToTtf(readFileSync(join(process.cwd(), 'node_modules/@fontsource', name)))
let fonts: Parameters<typeof satori>[1]['fonts'] | undefined
let avatar: string | undefined

function loadAssets() {
  fonts ??= [
    { name: 'Anybody', data: fontFile('anybody/files/anybody-latin-800-normal.woff'), weight: 800, style: 'normal' },
    { name: 'Familjen Grotesk', data: fontFile('familjen-grotesk/files/familjen-grotesk-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Familjen Grotesk', data: fontFile('familjen-grotesk/files/familjen-grotesk-latin-700-normal.woff'), weight: 700, style: 'normal' },
  ]
  avatar ??= `data:image/jpeg;base64,${readFileSync(join(process.cwd(), 'public/moriel-320px.jpg')).toString('base64')}`
  return { fonts, avatar }
}

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown; src?: string; width?: number; height?: number } }
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } })

const truncate = (text: string, length: number) => (text.length <= length ? text : `${text.slice(0, length - 1).trimEnd()}…`)

function titleSize(title: string, hasImage: boolean) {
  if (hasImage) return title.length <= 40 ? 62 : title.length <= 65 ? 50 : 44
  return title.length <= 25 ? 104 : title.length <= 50 ? 80 : 62
}

function layout(card: SocialCard, hasImage: boolean, avatarSrc: string): Node {
  const textWidth = CARD_WIDTH - PADDING * 2 - (hasImage ? PICTURE.width + 40 : 0)
  return el(
    'div',
    {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      padding: PADDING,
      // Satori's default is content-box, which would push the bottom row off the card.
      boxSizing: 'border-box',
      color: INK,
      fontFamily: 'Familjen Grotesk',
    },
    [
      el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', flexGrow: 1, width: textWidth }, [
        card.eyebrow ? el('div', { marginBottom: 18, fontSize: 28, fontWeight: 700 }, truncate(card.eyebrow, 60)) : null,
        el('div', { fontFamily: 'Anybody', fontWeight: 800, fontSize: titleSize(card.title, hasImage), lineHeight: 1.04, letterSpacing: '-0.01em' }, truncate(card.title, 110)),
        card.description
          ? el('div', { marginTop: 24, fontSize: 34, lineHeight: 1.35, maxWidth: 960 }, truncate(card.description, 140))
          : null,
      ].filter(Boolean)),
      el('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
        el('div', { display: 'flex', alignItems: 'center' }, [
          { type: 'img', props: { src: avatarSrc, width: 64, height: 64, style: { borderRadius: 32, marginRight: 18 } } },
          el('div', { fontSize: 32, fontWeight: 700 }, 'Moriel Writes Tech'),
        ]),
        el('div', { fontSize: 28 }, 'blog.moriel.tech'),
      ]),
    ],
  )
}

/** A local image's file, if Astro exposes it; remote or /public images leave the card without a picture. */
function imageFile(image: SocialCard['image']) {
  if (!image || typeof image === 'string') return undefined
  return (image as ImageMetadata & { fsPath?: string }).fsPath
}

const roundedMask = ({ width, height, radius }: typeof PICTURE) =>
  Buffer.from(`<svg width="${width}" height="${height}"><rect width="100%" height="100%" rx="${radius}"/></svg>`)

export async function renderCard(card: SocialCard) {
  const { fonts, avatar } = loadAssets()
  const file = imageFile(card.image)
  const svg = await satori(layout(card, Boolean(file), avatar) as never, { width: CARD_WIDTH, height: CARD_HEIGHT, fonts })
  const picture = file && {
    input: await sharp(file)
      .resize(PICTURE.width, PICTURE.height, { fit: 'cover' })
      .composite([{ input: roundedMask(PICTURE), blend: 'dest-in' }])
      .png()
      .toBuffer(),
    left: CARD_WIDTH - PADDING - PICTURE.width,
    top: PADDING + 20,
  }
  return sharp({ create: { width: CARD_WIDTH, height: CARD_HEIGHT, channels: 3, background: COVERS[card.color ?? 'lilac'] } })
    .composite([...(picture ? [picture] : []), { input: Buffer.from(svg) }])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer()
}
