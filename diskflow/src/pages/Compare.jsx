import { useState } from 'react'
import { useDisk } from '../store/DiskContext.jsx'
import { ALGOS, KEYS, countFree, parseAddrs, makeDisk } from '../lib/disk.js'
import { PageHead, ResultBanner } from '../components/Ui.jsx'
import { StructView } from '../components/Views.jsx'
const ROWS = [['Storage overhead', 'Fixed: 1 bit per block, even when the disk is full.', 'One pointer per free block, stored inside free blocks. Shrinks as disk fills.', 'About one address per free block, stored inside free blocks, plus one pointer per group.'],
  ['Allocation performance', 'Scan cost depends on where the first suitable run is. Fast on a mostly free disk, slower when fragmented.', 'Taking from the head is cheap. Picking specific blocks needs a traversal.', 'Many addresses are read from one group at once, so fewer reads for multi-block requests.'],
  ['Release performance', 'Flip one bit per block.', 'Insert at head, constant work per block.', 'Append to the last group or start a new one.'],
  ['Search complexity', 'Linear scan for contiguous space. Hardware word scanning can speed it up.', 'No search for “any free block”; traversal for specific ones.', 'Scan groups; cheaper than walking every node.'],
  ['Advantages', 'Simple, compact, easy to find contiguous runs.', 'No extra table, trivial insert/remove at head.', 'Finds many free blocks quickly with few disk reads.'],
  ['Disadvantages', 'Bitmap must be kept (and cached) in memory; large for huge disks.', 'Hard to find contiguous space; reading the list costs disk I/O.', 'Group bookkeeping is more complex; contiguity is still not easy to find.']]
export default function Compare() {
  const { disk, structs, last, perform, loadDisk, ask } = useDisk()
  const [n, setN] = useState('3'), [txt, setTxt] = useState(''), [policy, setPolicy] = useState('bitmap'), [res, setRes] = useState(null), [size, setSize] = useState(String(disk.length))
  const free = countFree(disk), used = disk.length - free
  const fail = (error) => setRes({ ok: false, error, addrs: [], work: { bitmap: 0, linked: 0, grouping: 0 } })
  const rel = () => { const p = parseAddrs(txt, disk.length); p.error ? fail(p.error) : setRes(perform({ kind: 'release', addrs: p.addrs, policy })) }
  const resize = async () => { const v = Number(size); if (!Number.isInteger(v) || v < 4 || v > 256) return fail('Disk size must be a whole number from 4 to 256.'); if (await ask(`Resize to ${v} blocks? This clears the disk.`)) { loadDisk(makeDisk(v, 0)); setRes(null) } }
  return <div className="space-y-6"><PageHead title="Live Comparison" sub="One disk, three structures. Every operation is applied to all of them so they always agree." />
    <div className="card grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div><label className="text-xs">Disk size</label><div className="flex gap-2"><input className="input" type="number" value={size} onChange={(e) => setSize(e.target.value)} /><button className="btn btn-ghost" onClick={resize}>Set</button></div></div>
      <div><label className="text-xs">Allocate blocks</label><div className="flex gap-2"><input className="input" type="number" min="1" value={n} onChange={(e) => setN(e.target.value)} /><button className="btn" onClick={() => setRes(perform({ kind: 'alloc', n: Number(n), policy }))}>Run</button></div></div>
      <div><label className="text-xs">Release addresses</label><div className="flex gap-2"><input className="input" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="0-2, 7" /><button className="btn btn-danger" onClick={rel}>Run</button></div></div>
      <div><label className="text-xs">Who chooses the blocks?</label><select className="input" value={policy} onChange={(e) => setPolicy(e.target.value)}><option value="bitmap">Bitmap (contiguous first-fit)</option><option value="linked">Linked List (from head)</option><option value="grouping">Grouping (from first group)</option><option value="lowest">Lowest free addresses</option></select></div></div>
    <ResultBanner res={res} />
    <div className="grid gap-4 xl:grid-cols-3">{KEYS.map((k) => <div key={k} className="card"><h2 className="font-medium">{ALGOS[k].name}</h2>
      <div className="my-2 grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-lg bg-emerald-500/10 p-2"><b className="text-lg">{free}</b><br />free</div><div className="rounded-lg bg-indigo-500/10 p-2"><b className="text-lg">{used}</b><br />allocated</div><div className="rounded-lg bg-cyan-500/10 p-2"><b className="text-lg">{ALGOS[k].overheadBytes(structs[k])}</b><br />metadata bytes*</div></div>
      <p className="mb-2 text-xs text-slate-500">Last op: {res ? `${res.work[k]} ${ALGOS[k].workLabel}` : '—'} · {res ? (res.ok ? 'success' : 'failed') : 'no operation yet'}</p>
      <StructView algo={k} s={structs[k]} last={last} /></div>)}</div>
    <p className="text-xs text-slate-500">*Assumes 4-byte addresses. Linked-list and grouping metadata live inside free blocks, so it is not extra disk space in the same way the bitmap is.</p>
    <div className="card overflow-x-auto"><h2 className="mb-1 font-medium">How they compare</h2><p className="mb-3 text-xs text-slate-500">No method is always fastest. Results depend on the operation, how fragmented the disk is, and the implementation.</p>
      <table className="w-full min-w-[640px] text-left text-sm"><thead><tr className="border-b border-slate-300 dark:border-white/10"><th className="p-2"></th><th className="p-2">Bitmap</th><th className="p-2">Linked List</th><th className="p-2">Grouping</th></tr></thead>
        <tbody>{ROWS.map(([h, ...c]) => <tr key={h} className="border-b border-slate-200 align-top dark:border-white/5"><td className="p-2 font-medium">{h}</td>{c.map((x, i) => <td key={i} className="p-2">{x}</td>)}</tr>)}</tbody></table></div></div>
}
