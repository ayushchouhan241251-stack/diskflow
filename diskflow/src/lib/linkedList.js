// Linked list: every free block stores a pointer to the next free block; the OS keeps only the head pointer.
export const linkedList = {
  key: 'linked', name: 'Linked List', workLabel: 'nodes traversed',
  create(disk) {
    let head = null, tail = null
    disk.forEach((b, i) => { if (b === 0) { const nd = { addr: i, next: null }; tail ? (tail.next = nd) : (head = nd); tail = nd } })
    return { head }
  },
  allocate(s, n) { // take n nodes from the head
    const addrs = []; let work = 0
    while (addrs.length < n && s.head) { addrs.push(s.head.addr); s.head = s.head.next; work++ }
    return { addrs, work }
  },
  allocateAt(s, addrs) { // unlink specific nodes (needs a traversal)
    let work = 0
    for (const a of addrs) {
      let prev = null, cur = s.head
      while (cur && cur.addr !== a) { prev = cur; cur = cur.next; work++ }
      if (cur) { work++; prev ? (prev.next = cur.next) : (s.head = cur.next) }
    }
    return { work }
  },
  release(s, addrs) { addrs.forEach((a) => { s.head = { addr: a, next: s.head } }); return { work: addrs.length } }, // O(1) insert at head
  toArray(s) { const out = []; for (let c = s.head; c; c = c.next) out.push(c.addr); return out },
  overheadBytes: (s) => linkedList.toArray(s).length * 4,
}
