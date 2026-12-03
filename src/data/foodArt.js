// Original food illustrations, drawn as SVG so the app never depends on an image host.
// To use photos instead, replace an item's `image` in menu.js with a photo URL.

// Small deterministic random generator so toppings look scattered but never change.
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const scatter = (seed, count, cx, cy, radius, draw) => {
  const r = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const angle = r() * Math.PI * 2
    const dist = Math.sqrt(r()) * radius
    return draw(+(cx + Math.cos(angle) * dist).toFixed(1), +(cy + Math.sin(angle) * dist).toFixed(1), Math.round(r() * 360), i)
  }).join('')
}

const frame = (from, to, body) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>
<radialGradient id="bun" cx=".38" cy=".25" r=".85"><stop offset="0" stop-color="#FFC66B"/><stop offset=".55" stop-color="#E8923A"/><stop offset="1" stop-color="#B8641F"/></radialGradient></defs>
<rect width="400" height="280" fill="url(#bg)"/>${body}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#172033" opacity=".18"/>`
const plate = (cx, cy, r, fill = '#FFFDF9') =>
  `${shadow(cx + 6, cy + 12, r, r)}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r - 14}" fill="none" stroke="#172033" stroke-opacity=".08" stroke-width="3"/>`

const burger = frame('#FFD9A0', '#FF9A62', `
${shadow(204, 238, 128, 17)}
<path d="M92 196h216v14c0 16-14 26-32 26H124c-18 0-32-10-32-26z" fill="url(#bun)"/>
<rect x="86" y="170" width="228" height="30" rx="15" fill="#8A4A22"/>
${scatter(7, 26, 200, 185, 12, (x, y, a, i) => `<circle cx="${100 + i * 8}" cy="${y}" r="3" fill="#C77A35"/>`)}
<path d="M90 158h220l-12 16h-46l-18 22-20-22H102z" fill="#FFC531"/>
<rect x="94" y="144" width="212" height="18" rx="9" fill="#E8483B"/>
<path d="M82 140q16-16 30 0t30 0 30 0 30 0 30 0 30 0 30 0 26 0q-6 18-24 12-14 12-30 0-16 12-30 0-16 12-30 0-16 12-30 0-16 12-30 0-16 12-30 0-22 6-32-12z" fill="#6DB33F"/>
<path d="M92 134C92 74 140 48 200 48s108 26 108 86c0 8-6 10-14 10H106c-8 0-14-2-14-10z" fill="url(#bun)"/>
${scatter(11, 20, 200, 90, 62, (x, y, a) => `<ellipse cx="${x}" cy="${(y - 90) * 0.5 + 84}" rx="5" ry="2.8" fill="#FFF0C9" transform="rotate(${a} ${x} ${(y - 90) * 0.5 + 84})"/>`)}
`)

const pizza = frame('#2F4A3C', '#1B2D2A', `
${plate(200, 142, 128, '#C89257')}
<circle cx="200" cy="142" r="113" fill="#E9A64B"/><circle cx="200" cy="142" r="99" fill="#D9452F"/><circle cx="200" cy="142" r="92" fill="#FFD36B"/>
${scatter(23, 14, 200, 142, 76, (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="14" fill="#FFF6E2" transform="rotate(${a} ${x} ${y})"/>`)}
${scatter(41, 16, 200, 142, 84, (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#E8963A" opacity=".75"/>`)}
${scatter(5, 8, 200, 142, 72, (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-17 0C-8-14 9-12 17 0 8 12-9 14-17 0z" fill="#3E8E41"/><path d="M-14 0H13" stroke="#8CCB6E" stroke-width="1.6"/></g>`)}
<g stroke="#B9772F" stroke-width="2.5" opacity=".65"><path d="M200 30v224M103 86l194 112M103 198L297 86"/></g>
`)

const dosa = frame('#F6C453', '#E58A2B', `
${plate(200, 140, 128, '#E9EDF0')}
<path d="M72 190C112 100 212 54 322 66c8 1 10 9 4 15C262 142 186 190 90 208c-15 3-24-5-18-18z" fill="#C9741F"/>
<path d="M82 188C124 108 214 66 314 72 252 130 178 178 92 198z" fill="#EBA23B"/>
<g fill="none" stroke="#FFD27A" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M112 176q58-74 158-94"/><path d="M142 172q46-52 112-72"/></g>
${scatter(9, 30, 192, 135, 56, (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#A9561A" opacity=".7"/>`)}
<circle cx="150" cy="82" r="31" fill="#B9C0C8"/><circle cx="150" cy="82" r="25" fill="#F4F6E4"/>
${scatter(19, 9, 150, 82, 17, (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" fill="#5B8F45" transform="rotate(${a} ${x} ${y})"/>`)}
<circle cx="266" cy="198" r="37" fill="#B9C0C8"/><circle cx="266" cy="198" r="31" fill="#D8621F"/>
${scatter(31, 10, 266, 198, 21, (x, y, a, i) => `<circle cx="${x}" cy="${y}" r="4" fill="${i % 2 ? '#F2A93B' : '#8F3A16'}"/>`)}
`)

const wrapHalf = (x, y, angle) => `<g transform="translate(${x} ${y}) rotate(${angle})">
<rect x="-36" y="-70" width="84" height="158" rx="34" fill="#172033" opacity=".16"/>
<path d="M-42-74h84V48c0 24-18 38-42 38S-42 72-42 48z" fill="#EBC184"/>
<g stroke="#B97F42" stroke-width="5" stroke-linecap="round" opacity=".6"><path d="M-28-34l52 20M-30 4l56 22M-24 42l38 16"/></g>
<ellipse cy="-74" rx="42" ry="23" fill="#F6D9A6"/><ellipse cy="-74" rx="34" ry="17" fill="#6DAE45"/>
<rect x="-26" y="-85" width="20" height="17" rx="4" fill="#FFF4DA"/><rect x="5" y="-79" width="19" height="15" rx="4" fill="#FFF4DA"/>
<circle cx="4" cy="-84" r="8" fill="#E2483A"/><circle cx="-12" cy="-65" r="6" fill="#8E3F8F"/><circle cx="25" cy="-69" r="5" fill="#F29A2E"/>
</g>`

const wrap = frame('#BFE3C0', '#6FB58C', `${plate(200, 148, 126)}${wrapHalf(158, 164, -24)}${wrapHalf(244, 158, 22)}`)

const fries = frame('#8FC3F0', '#4A79C4', `
${shadow(206, 252, 105, 14)}
${scatter(57, 38, 200, 100, 62, (x, y, a, i) => {
  const lean = (x - 200) * 0.28
  return `<rect x="${x - 6}" y="${(y - 100) * 0.55 + 46}" width="13" height="118" rx="3" fill="${['#FFD24A', '#FFC233', '#F2AE25'][i % 3]}" stroke="#C98313" stroke-width="1" transform="rotate(${lean.toFixed(1)} ${x} 175)"/>`
})}
<path d="M112 142q88 40 176 0l-22 102q-3 12-16 12H150q-13 0-16-12z" fill="#E4412F"/>
<path d="M150 164l12 92h30l-4-86q-20 0-38-6zM250 164l-12 92h-30l4-86q20 0 38-6z" fill="#FFF4E4"/>
`)

const coffee = frame('#E7C7A5', '#A9744F', `
${shadow(206, 250, 88, 14)}
<path d="M236 18l-26 92" stroke="#FF6B35" stroke-width="13" stroke-linecap="round"/>
<path d="M130 78h140l-17 160q-2 15-18 15h-70q-16 0-18-15z" fill="#FFFFFF" opacity=".45"/>
<path d="M137 106h126l-14 128q-1 11-13 11h-72q-12 0-13-11z" fill="#8B5533"/>
<path d="M137 106h126l-4 36q-30 22-60 4t-58 6z" fill="#D9B08A"/>
<rect x="154" y="148" width="36" height="36" rx="8" fill="#fff" opacity=".35" transform="rotate(-16 172 166)"/>
<rect x="206" y="174" width="34" height="34" rx="8" fill="#fff" opacity=".3" transform="rotate(20 223 191)"/>
<path d="M126 82q2-26 30-22 6-28 40-22 28-14 44 14 34-2 34 30z" fill="#FFF6E8"/>
<path d="M160 56q22 20 44 0t38 10" fill="none" stroke="#7A4526" stroke-width="5" stroke-linecap="round"/>
<rect x="122" y="76" width="156" height="12" rx="6" fill="#fff" opacity=".85"/>
<path d="M148 114l11 112" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>
${[[70, 214, 30], [96, 238, -20], [318, 226, 55], [340, 198, 5]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="14" ry="10" fill="#4A2A17"/><path d="M${x - 11} ${y}q11 7 22 0" fill="none" stroke="#B98A63" stroke-width="2"/></g>`).join('')}
`)

export const foodArt = { burger, pizza, dosa, wrap, fries, coffee }
