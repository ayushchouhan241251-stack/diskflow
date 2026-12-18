import { ALGOS, buildAll } from './disk.js'
// Builds a step-by-step explanation for one operation on a copy of the current disk (does not change the real disk).
export function genSteps(algo, kind, arg, disk, k) {
  const S = buildAll(disk, k)[algo], A = ALGOS[algo], st = []
  const add = (text, hl = []) => st.push({ text, hl })
  if (kind === 'alloc') {
    const n = arg
    if (algo === 'bitmap') {
      add(`Goal: allocate ${n} contiguous block(s) using first-fit. Scan the bitmap from entry 0.`)
      let run = 0
      for (let i = 0; i < disk.length; i++) {
        if (disk[i] === 0) { run++; add(`Bit ${i} is 0 (free). Current free run = ${run}.`, [i]) } else { run = 0; add(`Bit ${i} is 1 (allocated). Reset the run to 0.`, [i]) }
        if (run === n) { const r = A.allocate(S, n); add(`Run of ${n} found: blocks ${r.addrs.join(', ')}. Set those bits to 1.`, r.addrs); return st }
      }
      add(`End of bitmap reached with no run of ${n} free blocks. Allocation fails.`)
    } else if (algo === 'linked') {
      add(`Goal: allocate ${n} block(s). The head pointer already names the first free block.`)
      for (let i = 0; i < n; i++) {
        if (!S.head) { add('The list is empty (head = NULL). No more free blocks: allocation fails.'); return st }
        const h = S.head.addr; add(`Head points to block ${h}. Give block ${h} to the file.`, [h])
        S.head = S.head.next; add(`Move head to the next node: ${S.head ? 'block ' + S.head.addr : 'NULL'}.`, S.head ? [S.head.addr] : [])
      }
    } else {
      add(`Goal: allocate ${n} block(s). Read the first group: it lists several free blocks at once.`)
      let left = n
      while (left > 0) {
        if (!S.groups.length) { add('No groups left: allocation fails.'); return st }
        const g = S.groups[0]; add(`Group read. Home block ${g[0]} lists entries [${g.slice(1).join(', ') || 'none'}]${S.groups[1] ? `; its last slot points to next group at block ${S.groups[1][0]}` : '; no next group (NULL)'}.`, g)
        const take = Math.min(left, g.length); const got = g.splice(g.length - take, take)
        add(`Allocate ${take} block(s) from this group: ${got.join(', ')}.`, got); left -= take
        if (!g.length) { S.groups.shift(); add('Group is empty, so the next group becomes the first group.') }
      }
    }
  } else {
    for (const a of arg) {
      if (algo === 'bitmap') add(`Release block ${a}: set bit ${a} from 1 to 0. No search needed.`, [a])
      else if (algo === 'linked') add(`Release block ${a}: new node points to the old head, then head is set to block ${a}.`, [a])
      else { const last = S.groups[S.groups.length - 1]; add(last && last.length < S.k ? `Release block ${a}: last group has room (${last.length}/${S.k}), so append it there.` : `Release block ${a}: last group is full (or none exists), so block ${a} becomes the home of a new group.`, [a]); A.release(S, [a]) }
    }
  }
  add('Operation complete.'); return st
}
