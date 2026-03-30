// Run with: node generate-icons.mjs
import fs from 'fs'

// Simple orange circle SVG as placeholder icon
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="80" fill="#0f0f0f"/>
  <circle cx="256" cy="256" r="160" fill="#ea580c"/>
  <text x="256" y="310" font-size="180" text-anchor="middle" fill="white"
    font-family="Arial" font-weight="bold">H</text>
</svg>`

fs.writeFileSync('./public/pwa-192.png', svg) // temp placeholder
fs.writeFileSync('./public/pwa-512.png', svg)
console.log('Icons written! Replace with real PNGs later.')