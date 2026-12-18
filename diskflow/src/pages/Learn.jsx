import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { PageHead } from '../components/Ui.jsx'
import { BlockGrid } from '../components/Views.jsx'
const demo = [1, 1, 0, 0, 1, 0, 0, 0]
const T = [
  ['1. What is free-space management?', <p>The operating system must remember which disk blocks are free and which are used by files. The data structure that records this is called the <b>free-space list</b> (even when it is not literally a list).</p>],
  ['2. Why is it needed?', <p>Without it the OS could not create files, grow them, or reuse space after a delete. Good free-space management keeps allocation fast, wastes little space, and makes it possible to find contiguous space when a file needs it.</p>],
  ['3. Bitmap method', <><p>One bit per block: 0 = free, 1 = allocated. Example disk of 8 blocks: <code>11001000</code>. To allocate 2 contiguous blocks, scan for “00” (first-fit): blocks 2–3.</p><div className="max-w-xs py-2"><BlockGrid disk={demo} /></div></>],
  ['4. Linked List method', <p>Each free block stores the address of the next free block, and the OS keeps a pointer to the first one (head). Allocation removes from the head, release inserts at the head. No extra table is needed, but walking the list reads many blocks and contiguous space is hard to find.</p>],
  ['5. Grouping method', <p>The first free block stores the addresses of n free blocks. The first n−1 are free and the last one holds the next group of addresses. Many free blocks can be found in a single disk read, unlike a plain linked list.</p>],
  ['6. Advantages and disadvantages', <ul className="list-disc pl-5"><li><b>Bitmap:</b> simple, easy contiguous search; needs memory for the whole map.</li><li><b>Linked list:</b> no table, cheap head operations; slow traversal.</li><li><b>Grouping:</b> fewer reads for many blocks; more bookkeeping.</li></ul>],
  ['7. Real-world applications', <p>Bitmaps are used by many file systems, for example ext4 block bitmaps and NTFS’s $Bitmap. Linked and grouped free lists appear in classic Unix file systems and in teaching material; modern systems often combine ideas (e.g. extents, B-trees).</p>],
  ['8. Comparison', <p>Use the <b>Live Comparison</b> page: it runs the same operations on all three methods and shows the work each one does. No method wins every time; it depends on the operation and on fragmentation.</p>]]
export default function Learn() {
  const [open, setOpen] = useState(0)
  return <div className="space-y-3"><PageHead title="Learning Center" sub="Short explanations with examples. Try the simulators to see each idea in action." />
    {T.map(([h, body], i) => <div key={h} className="card"><button className="flex w-full items-center justify-between text-left font-medium" onClick={() => setOpen(open === i ? -1 : i)}>{h}<ChevronDown className={`transition ${open === i ? 'rotate-180' : ''}`} size={18} /></button>
      {open === i && <div className="page mt-3 space-y-2 text-sm leading-relaxed">{body}</div>}</div>)}</div>
}
