// Builds the profile README artwork: a header banner and one card per
// project, each in a light and a dark variant (assets/*-light.svg, *-dark.svg).
// Palette matches pranavsen.dev. Run: node scripts/build-assets.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

const THEMES = {
  dark: {
    bg: '#191c1d',
    surface: '#202425',
    sunk: '#151819',
    ink: '#f2eee7',
    text: '#d6d2cb',
    muted: '#8f8b84',
    line: '#2e3233',
    strong: '#434849',
    accent: '#c3a17d',
    accentSoft: 'rgba(195,161,125,0.14)',
  },
  light: {
    bg: '#f5f2ec',
    surface: '#fffefa',
    sunk: '#ede9e1',
    ink: '#232323',
    text: '#3d3a35',
    muted: '#7a756b',
    line: '#e2ddd3',
    strong: '#cfc7b9',
    accent: '#987047',
    accentSoft: 'rgba(152,112,71,0.12)',
  },
}

const SANS = "'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif"
const MONO = "'JetBrains Mono','SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace"
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function style(t) {
  return `<style>
    .ink{fill:${t.ink}} .text{fill:${t.text}} .muted{fill:${t.muted}} .acc{fill:${t.accent}}
    .sans{font-family:${SANS}} .mono{font-family:${MONO}}
    .box{fill:${t.surface};stroke:${t.strong};stroke-width:1.2}
    .box-acc{fill:${t.accentSoft};stroke:${t.accent};stroke-width:1.4}
    .wire{fill:none;stroke:${t.muted};stroke-width:1.3}
    .wire-acc{fill:none;stroke:${t.accent};stroke-width:1.8}
    .faint{fill:none;stroke:${t.line};stroke-width:1}
    @media (prefers-reduced-motion: reduce){ .pulse{display:none} }
  </style>`
}

function grid(t, w, h, step = 24) {
  return `<defs><pattern id="g" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
    <path d="M${step} 0H0V${step}" fill="none" stroke="${t.line}" stroke-width="1"/></pattern>
    <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${t.bg}" stop-opacity="1"/>
    <stop offset="0.55" stop-color="${t.bg}" stop-opacity="0.2"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#fade)"/>`
}

// A signal travelling along a path, looping.
const pulse = (t, d, dur = 4, delay = 0) =>
  `<circle class="pulse" r="3.2" fill="${t.accent}"><animateMotion dur="${dur}s" begin="${delay}s" repeatCount="indefinite" path="${d}"/></circle>`

// ------------------------------------------------------------------ banner
function banner(t) {
  const W = 1200
  const H = 300
  // chip floorplan on the right
  const dx = 790
  const dy = 40
  const ds = 220
  const pads = []
  for (let i = 0; i < 9; i++) {
    const o = 18 + i * 23
    pads.push(`<rect x="${dx + o}" y="${dy - 12}" width="10" height="8" rx="1" fill="${t.strong}"/>`)
    pads.push(`<rect x="${dx + o}" y="${dy + ds + 4}" width="10" height="8" rx="1" fill="${t.strong}"/>`)
    pads.push(`<rect x="${dx - 12}" y="${dy + o}" width="8" height="10" rx="1" fill="${t.strong}"/>`)
    pads.push(`<rect x="${dx + ds + 4}" y="${dy + o}" width="8" height="10" rx="1" fill="${t.strong}"/>`)
  }
  const blocks = [
    [16, 16, 92, 58, 'box'],
    [116, 16, 88, 58, 'box'],
    [16, 82, 188, 34, 'box-acc'],
    [16, 124, 188, 34, 'box-acc'],
    [16, 166, 58, 38, 'box'],
    [82, 166, 58, 38, 'box'],
    [148, 166, 56, 38, 'box'],
  ]
  const slices = []
  for (const row of [82, 124]) {
    for (let i = 1; i < 4; i++) {
      slices.push(`<path d="M${dx + 16 + i * 47} ${dy + row + 6}V${dy + row + 28}" stroke="${t.accent}" stroke-opacity="0.45" stroke-width="1"/>`)
    }
  }
  const route = `M${dx + 62} ${dy + 74} V${dy + 82} M${dx + 160} ${dy + 74} V${dy + 82}`
  const loop = `M${dx + 8} ${dy + 99} H${dx - 30} V${dy + 230} H${dx + 110} V${dy + 204}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${style(t)}
  <rect width="${W}" height="${H}" rx="18" fill="${t.bg}"/>
  <g opacity="0.9">${grid(t, W, H)}</g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${t.line}"/>

  <text x="64" y="104" class="mono acc" font-size="15" letter-spacing="3">VLSI &amp; AI</text>
  <text x="62" y="168" class="sans ink" font-size="58" font-weight="600" letter-spacing="-2">pranav senthilkumar</text>
  <text x="64" y="208" class="sans muted" font-size="20">electrical engineering honors · texas a&amp;m</text>
  <path d="M64 238 H124" stroke="${t.accent}" stroke-width="2"/>

  <rect x="${dx}" y="${dy}" width="${ds}" height="${ds}" rx="6" fill="${t.surface}" stroke="${t.strong}" stroke-width="1.4"/>
  ${pads.join('')}
  ${blocks.map(([x, y, w, h, c]) => `<rect class="${c}" x="${dx + x}" y="${dy + y}" width="${w}" height="${h}" rx="3"/>`).join('')}
  ${slices.join('')}
  <path class="wire" d="${route}"/>
  <path class="wire-acc" d="${loop}" stroke-opacity="0.7"/>
  ${pulse(t, `M${dx + 62} ${dy + 74} V${dy + 120} H${dx + 160} V${dy + 185} H${dx + 62} Z`, 6)}
  ${pulse(t, loop, 5, 1.5)}
</svg>`
}

// ------------------------------------------------------------------ cards
const CW = 600
const CH = 272

function card(t, { name, tag, line, art }) {
  const [l1, l2] = line
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
  ${style(t)}
  <rect x="0.5" y="0.5" width="${CW - 1}" height="${CH - 1}" rx="16" fill="${t.surface}" stroke="${t.line}"/>
  <rect x="1" y="1" width="${CW - 2}" height="128" rx="15" fill="${t.sunk}"/>
  <rect x="1" y="110" width="${CW - 2}" height="19" fill="${t.sunk}"/>
  <path d="M1 129 H${CW - 1}" stroke="${t.line}"/>
  <g>${art(t)}</g>
  <text x="32" y="180" class="sans ink" font-size="32" font-weight="600" letter-spacing="-0.6">${esc(name)}</text>
  <text x="${CW - 32}" y="178" text-anchor="end" class="mono acc" font-size="13" letter-spacing="1.5">${esc(tag.toUpperCase())}</text>
  <text x="32" y="216" class="sans text" font-size="19">${esc(l1)}</text>
  ${l2 ? `<text x="32" y="243" class="sans text" font-size="19">${esc(l2)}</text>` : ''}
</svg>`
}

// --- art: one small drawing per project, inside the 600×128 band

function nexusArt(t) {
  const threads = Array.from({ length: 8 }, (_, i) => `<rect x="${216 + i * 22}" y="18" width="14" height="14" rx="2" class="box"/>`).join('')
  const lane = (y, parts) => {
    let x = 200
    return parts
      .map((b) => {
        const w = (b / 8) * 50 - 6
        const el = `<rect x="${x}" y="${y}" width="${w}" height="26" rx="3" class="${b > 8 ? 'box-acc' : 'box'}"/>
        <text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" class="mono muted" font-size="11">${b}b</text>`
        x += w + 6
        return el
      })
      .join('')
  }
  return `${threads}<path class="wire" d="M300 36 V48"/>
  ${lane(52, [16, 8, 8])}${lane(86, [24, 8])}
  ${pulse(t, 'M300 36 V48 H220 V60', 2.4)}`
}

function vtrimArt(t) {
  // stacked CFET cross-section: p tier under n tier, trim electrode on one face
  const sheet = (y, label) => `<rect x="232" y="${y}" width="136" height="12" rx="3" class="box"/>
    <text x="224" y="${y + 10}" text-anchor="end" class="mono muted" font-size="10.5">${label}</text>`
  return `<rect x="216" y="16" width="168" height="98" rx="6" fill="none" stroke="${t.strong}" stroke-dasharray="3 3"/>
  ${sheet(30, 'n')}${sheet(48, 'n')}${sheet(76, 'p')}${sheet(94, 'p')}
  <rect x="368" y="26" width="10" height="84" rx="2" class="box-acc"/>
  <path class="wire-acc" d="M378 68 H430"/>
  <text x="436" y="64" class="mono acc" font-size="10.5">HZO trim</text>
  <text x="436" y="80" class="mono muted" font-size="10.5">Δvth</text>
  <circle class="pulse" cx="404" cy="68" r="3.2" fill="${t.accent}"><animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite"/></circle>`
}

function crosslayerArt(t) {
  return `<rect x="150" y="18" width="300" height="34" rx="4" class="box"/>
  <text x="300" y="40" text-anchor="middle" class="mono muted" font-size="11.5">software</text>
  <rect x="150" y="80" width="300" height="34" rx="4" class="box"/>
  <text x="300" y="102" text-anchor="middle" class="mono muted" font-size="11.5">hardware</text>
  <path d="M150 66 H450" stroke="${t.accent}" stroke-dasharray="4 4" stroke-width="1.4"/>
  ${[200, 260, 340, 400]
    .map((x, i) => `<rect x="${x - 7}" y="59" width="14" height="14" rx="3" class="box-acc"/><path d="M${x - 3} 66 l2.5 3 l4.5 -5.5" fill="none" stroke="${t.accent}" stroke-width="1.5"/>`)
    .join('')}
  ${pulse(t, 'M150 66 H450', 3)}`
}

function regdriftArt(t) {
  const col = (x, label, moved) =>
    `<text x="${x}" y="22" class="mono muted" font-size="10.5">${label}</text>` +
    ['CTRL', 'STATUS', 'DATA', 'IRQ']
      .map((r, i) => {
        const y = 30 + i * 22
        const hot = moved && r === 'STATUS'
        return `<rect x="${x}" y="${y}" width="110" height="18" rx="2" class="${hot ? 'box-acc' : 'box'}"/>
        <text x="${x + 8}" y="${y + 13}" class="mono ${hot ? 'acc' : 'muted'}" font-size="10">${r}</text>`
      })
      .join('')
  // v2 swaps STATUS and DATA: STATUS moved 0x8 -> 0xC
  const v2 = `<text x="360" y="22" class="mono muted" font-size="10.5">v2</text>` +
    ['CTRL', 'DATA', 'STATUS', 'IRQ']
      .map((r, i) => {
        const y = 30 + i * 22
        const hot = r === 'STATUS'
        return `<rect x="360" y="${y}" width="110" height="18" rx="2" class="${hot ? 'box-acc' : 'box'}"/>
        <text x="368" y="${y + 13}" class="mono ${hot ? 'acc' : 'muted'}" font-size="10">${r}</text>`
      })
      .join('')
  return `${col(130, 'v1', true)}${v2}
  <path class="wire-acc" d="M240 61 C300 61 300 83 358 83"/>
  <text x="300" y="118" text-anchor="middle" class="mono acc" font-size="10.5">0x8 → 0xC · breaking</text>`
}

const PROJECTS = [
  {
    file: 'nexus',
    name: 'nexus',
    tag: 'architecture',
    line: ['subword execution for rv32i: 8 threads', 'share 32-bit lanes of 8-bit slices.'],
    art: nexusArt,
  },
  {
    file: 'vtrim',
    name: 'vtrim',
    tag: 'devices',
    line: ['post-fab vth trimming for stacked cfets,', 'via a ferroelectric trim electrode.'],
    art: vtrimArt,
  },
  {
    file: 'crosslayer',
    name: 'crosslayer',
    tag: 'verification',
    line: ['contract testing at the hardware /', 'software boundary, on real runs.'],
    art: crosslayerArt,
  },
  {
    file: 'regdrift',
    name: 'regdrift',
    tag: 'tooling',
    line: ['catches register-map changes that', 'break firmware, before they merge.'],
    art: regdriftArt,
  },
]


// ------------------------------------------------------------------ about
const NOW = [
  ['ml researcher', 'live lab, texas a&m'],
  ['architecture', 'rev silicon'],
  ['consultancy team', 'aggies create'],
]
const STACK = [
  ['hardware', 'systemverilog · verilog · vivado · kicad'],
  ['software', 'python · c++ · typescript'],
  ['ml', 'pytorch · onnx runtime'],
]

function about(t) {
  const W = 1200
  const H = 300
  const rows = (items, x, y0, labelW) =>
    items
      .map(
        ([a, b], i) => `<text x="${x}" y="${y0 + i * 34}" class="sans" font-size="18">
      <tspan class="${labelW ? 'muted' : 'ink'}">${esc(a)}</tspan>${
        labelW ? `<tspan x="${x + labelW}" class="ink">${esc(b)}</tspan>` : `<tspan class="muted"> · ${esc(b)}</tspan>`
      }</text>`,
      )
      .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${style(t)}
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.surface}" stroke="${t.line}"/>

  <text x="56" y="62" class="mono acc" font-size="13" letter-spacing="3">ABOUT</text>
  <text x="56" y="104" class="sans ink" font-size="24" letter-spacing="-0.4">building hardware for ai, from architecture to silicon.</text>
  <text x="56" y="152" class="mono muted" font-size="12" letter-spacing="2.5">NOW</text>
  ${rows(NOW, 56, 186)}

  <path d="M716 48 V${H - 48}" stroke="${t.line}"/>

  <text x="760" y="62" class="mono acc" font-size="13" letter-spacing="3">STACK</text>
  ${rows(STACK, 760, 112, 104)}
</svg>`
}

mkdirSync('assets', { recursive: true })
for (const [mode, t] of Object.entries(THEMES)) {
  writeFileSync(`assets/banner-${mode}.svg`, banner(t))
  writeFileSync(`assets/about-${mode}.svg`, about(t))
  for (const p of PROJECTS) writeFileSync(`assets/${p.file}-${mode}.svg`, card(t, p))
}
console.log('wrote', 2 * (2 + PROJECTS.length), 'svgs')
