// Bitmap / bit vector: bits[i] = 0 (free) or 1 (allocated). Allocation = first-fit contiguous scan.
export const bitmap = {
  key: 'bitmap', name: 'Bitmap', workLabel: 'bitmap entries scanned',
  create: (disk) => ({ bits: [...disk] }),
  allocate(s, n) {
    let run = 0, scanned = 0
    for (let i = 0; i < s.bits.length; i++) {
      scanned++
      run = s.bits[i] === 0 ? run + 1 : 0
      if (run === n) { const addrs = Array.from({ length: n }, (_, k) => i - n + 1 + k); addrs.forEach((a) => (s.bits[a] = 1)); return { addrs, work: scanned } }
    }
    return { addrs: null, work: scanned, error: `No contiguous run of ${n} free blocks exists (free space is fragmented).` }
  },
  allocateAt(s, addrs) { addrs.forEach((a) => (s.bits[a] = 1)); return { work: addrs.length } },
  release(s, addrs) { addrs.forEach((a) => (s.bits[a] = 0)); return { work: addrs.length } },
  overheadBytes: (s) => Math.ceil(s.bits.length / 8),
}
