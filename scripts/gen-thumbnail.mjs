import sharp from 'sharp'
import { readFileSync } from 'fs'

const W = 1200
const H = 630

// 공책 줄 + 빨간 여백선 SVG
function linesSVG() {
  const lines = []
  for (let y = 32; y < H; y += 32) {
    lines.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(55,65,81,0.22)" stroke-width="1"/>`)
  }
  lines.push(`<line x1="60" y1="0" x2="60" y2="${H}" stroke="rgba(239,68,68,0.35)" stroke-width="1"/>`)
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${lines.join('')}</svg>`)
}

// 텍스트 SVG
function textSVG() {
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <text x="600" y="510"
      font-family="Apple SD Gothic Neo, Noto Sans KR, sans-serif"
      font-size="72" font-weight="700" fill="#1f2937" text-anchor="middle">나의 여행 스타일</text>
    <text x="600" y="578"
      font-family="Apple SD Gothic Neo, Noto Sans KR, sans-serif"
      font-size="38" fill="#6b7280" text-anchor="middle">나는 어떤 여행을 좋아할까?</text>
  </svg>`)
}

// 로고 리사이즈
const { data: logoData, info } = await sharp('public/images/logo.png')
  .resize(320, 320, { fit: 'inside', withoutEnlargement: false })
  .toBuffer({ resolveWithObject: true })

const top  = Math.round((H - info.height) / 2) - 60
const left = Math.round((W - info.width)  / 2)

await sharp({
  create: { width: W, height: H, channels: 3, background: { r: 253, g: 251, b: 240 } },
})
  .composite([
    { input: linesSVG(), top: 0, left: 0 },
    { input: logoData, top, left },
    { input: textSVG(), top: 0, left: 0 },
  ])
  .png()
  .toFile('public/images/thumbnail.png')

console.log(`thumbnail.png 생성 완료 (${info.width}×${info.height} 로고, 텍스트 포함)`)
