// Run: node generate-icons.mjs
// Generates PNG icons from SVG using canvas (optional — icons can also be sourced manually)
// This file is just a helper script, not part of the build

import { createCanvas } from 'canvas'
import { writeFileSync } from 'fs'

const sizes = [192, 512]

for (const size of sizes) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = '#0f172a'
  const r = size * 0.2
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.lineTo(size - r, 0)
  ctx.quadraticCurveTo(size, 0, size, r)
  ctx.lineTo(size, size - r)
  ctx.quadraticCurveTo(size, size, size - r, size)
  ctx.lineTo(r, size)
  ctx.quadraticCurveTo(0, size, 0, size - r)
  ctx.lineTo(0, r)
  ctx.quadraticCurveTo(0, 0, r, 0)
  ctx.closePath()
  ctx.fill()

  // Lightning bolt emoji
  ctx.font = `${size * 0.55}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('⚡', size / 2, size / 2)

  const buf = canvas.toBuffer('image/png')
  writeFileSync(`public/icons/icon-${size}.png`, buf)
  console.log(`Generated icon-${size}.png`)
}
