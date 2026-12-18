import { bitmap } from './bitmap.js'
import { linkedList } from './linkedList.js'
import { grouping } from './grouping.js'
export const ALGOS = { bitmap, linked: linkedList, grouping }
export const KEYS = ['bitmap', 'linked', 'grouping']
export const buildAll = (disk, k = 4) => ({ bitmap: bitmap.create(disk), linked: linkedList.create(disk), grouping: grouping.create(disk, k) })
export const makeDisk = (n, pct = 0) => Array.from({ length: n }, () => (Math.random() < pct ? 1 : 0))
export const countFree = (d) => d.reduce((a, b) => a + (b ? 0 : 1), 0)
export const sampleDisk = () => { const d = Array(64).fill(0); [[0, 6], [10, 4], [20, 9], [34, 3], [42, 5], [55, 4]].forEach(([s, l]) => { for (let i = s; i < s + l; i++) d[i] = 1 }); return d }
export const SCENARIOS = {
  'Empty disk': (n) => Array(n).fill(0),
  'Completely full': (n) => Array(n).fill(1),
  'Half full (sequential)': (n) => Array.from({ length: n }, (_, i) => (i < n / 2 ? 1 : 0)),
  'Fragmented (alternating)': (n) => Array.from({ length: n }, (_, i) => i % 2),
  'Mostly free (15% used)': (n) => makeDisk(n, 0.15),
  'Nearly full (85% used)': (n) => makeDisk(n, 0.85),
}
// Accepts "3, 5, 10-12"
export function parseAddrs(text, size) {
  if (!text || !text.trim()) return { error: 'Enter at least one block address, e.g. 3, 5, 10-12.' }
  const out = []
  for (const part of text.split(',').map((p) => p.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    if (!m) return { error: `"${part}" is not a valid address. Use whole numbers like 3, 5, 10-12.` }
    const a = +m[1], b = m[2] === undefined ? a : +m[2]
    if (b < a) return { error: `Range "${part}" is backwards.` }
    for (let i = a; i <= b; i++) { if (i >= size) return { error: `Block ${i} is outside the disk (valid: 0–${size - 1}).` }; out.push(i) }
  }
  if (new Set(out).size !== out.length) return { error: 'Duplicate block addresses were entered.' }
  return { addrs: out }
}
