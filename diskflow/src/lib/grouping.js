// Grouping: the first block of a group (its "home") stores up to k-1 free addresses plus a pointer
// to the home of the next group. groups[i] = [home, ...entries]; next pointer = groups[i+1][0].
export const grouping = {
  key: 'grouping', name: 'Grouping', workLabel: 'groups read',
  create(disk, k = 4) {
    const free = []; disk.forEach((b, i) => b === 0 && free.push(i))
    const groups = []; for (let i = 0; i < free.length; i += k) groups.push(free.slice(i, i + k))
    return { k, groups }
  },
  allocate(s, n) {
    const addrs = []; let work = 0
    while (addrs.length < n && s.groups.length) {
      const g = s.groups[0]; work++
      addrs.push(g.pop()) // use entries first, the home block (which holds the list) last
      if (!g.length) s.groups.shift()
    }
    return { addrs, work }
  },
  allocateAt(s, addrs) {
    let work = 0
    for (const a of addrs) for (let i = 0; i < s.groups.length; i++) {
      work++; const j = s.groups[i].indexOf(a)
      if (j >= 0) { s.groups[i].splice(j, 1); if (!s.groups[i].length) s.groups.splice(i, 1); break }
    }
    return { work }
  },
  release(s, addrs) {
    let work = 0
    for (const a of addrs) {
      work++; const last = s.groups[s.groups.length - 1]
      last && last.length < s.k ? last.push(a) : s.groups.push([a])
    }
    return { work }
  },
  freeList: (s) => s.groups.flat(),
  overheadBytes: (s) => s.groups.flat().length * 4,
}
