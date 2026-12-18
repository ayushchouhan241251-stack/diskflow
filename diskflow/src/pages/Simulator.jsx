import { useState } from 'react'
import { useDisk } from '../store/DiskContext.jsx'
import { ALGOS, countFree, parseAddrs, makeDisk } from '../lib/disk.js'
import { PageHead, ResultBanner, Stat } from '../components/Ui.jsx'
import { BlockGrid, Legend, StructView, BitmapView } from '../components/Views.jsx'
import { CircleDot, HardDrive, Search } from 'lucide-react'
const INFO = { bitmap: ['Bitmap Simulator', 'One bit per block: 0 = free, 1 = allocated. Allocation scans for the first contiguous run of free bits (first-fit).'],
  linked: ['Linked List Simulator', 'Free blocks form a chain. Allocation takes nodes from the head; released blocks are inserted at the head.'],
  grouping: ['Grouping Simulator', 'Free block addresses are stored in groups. Each group’s last slot points to the next group.'] }
export default function Simulator({ algo }) {
  const { disk, structs, last, perform, loadDisk, ask, settings, setGroupSize } = useDisk()
  const [n, setN] = useState('4'), [txt, setTxt] = useState(''), [sel, setSel] = useState([]), [res, setRes] = useState(null), [size, setSize] = useState(String(disk.length))
  const free = countFree(disk), used = disk.length - free
  const run = (o) => { const r = perform({ algo, ...o }); setRes(r); if (r.ok) setSel([]) }
  const toggle = (i) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))
  const selFree = sel.filter((i) => !disk[i]), selUsed = sel.filter((i) => disk[i])
  const releaseText = () => { const p = parseAddrs(txt, disk.length); if (p.error) return setRes({ ok: false, error: p.error, addrs: [], work: { bitmap: 0, linked: 0, grouping: 0 } }); run({ kind: 'release', addrs: p.addrs }) }
  const resize = async () => {
    const v = Number(size); if (!Number.isInteger(v) || v < 4 || v > 256) return setRes({ ok: false, error: 'Disk size must be a whole number from 4 to 256.', addrs: [], work: { bitmap: 0, linked: 0, grouping: 0 } })
    if (await ask(`Resize the disk to ${v} blocks? This clears the current disk.`)) { loadDisk(makeDisk(v, 0)); setSel([]); setRes(null) }
  }
  const lbl = ALGOS[algo].workLabel, w = res?.work?.[algo]
  return <div className="space-y-6"><PageHead title={INFO[algo][0]} sub={INFO[algo][1]} />
    <div className="grid gap-4 sm:grid-cols-3"><Stat icon={HardDrive} label="Total blocks" value={disk.length} /><Stat icon={CircleDot} label="Free" value={free} tone="text-emerald-400" /><Stat icon={CircleDot} label="Allocated" value={used} tone="text-indigo-400" /></div>
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="card space-y-4"><h2 className="font-medium">Controls</h2>
        <div><label className="text-xs">Blocks to allocate</label><div className="flex gap-2"><input className="input" type="number" min="1" value={n} onChange={(e) => setN(e.target.value)} /><button className="btn" onClick={() => run({ kind: 'alloc', n: Number(n) })}>Allocate</button></div></div>
        <div><label className="text-xs">Release addresses (e.g. 3, 5, 10-12)</label><div className="flex gap-2"><input className="input" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="0-3" /><button className="btn btn-danger" onClick={releaseText}>Release</button></div></div>
        <div><label className="text-xs">Or click blocks in the grid ({sel.length} selected)</label><div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={() => selFree.length ? run({ kind: 'alloc', addrs: selFree }) : setRes({ ok: false, error: 'Select at least one free block to allocate.', addrs: [], work: { bitmap: 0, linked: 0, grouping: 0 } })}>Allocate selected</button>
          <button className="btn btn-ghost" onClick={() => run({ kind: 'release', addrs: selUsed })}>Release selected</button><button className="btn btn-ghost" onClick={() => setSel([])}>Clear</button></div></div>
        <div><label className="text-xs">Disk size (4–256)</label><div className="flex gap-2"><input className="input" type="number" value={size} onChange={(e) => setSize(e.target.value)} /><button className="btn btn-ghost" onClick={resize}>Apply</button></div></div>
        {algo === 'grouping' && <div><label className="text-xs">Group size k: {settings.groupSize}</label><input type="range" min="2" max="8" value={settings.groupSize} onChange={(e) => setGroupSize(Number(e.target.value))} className="w-full" /></div>}
        <ResultBanner res={res} />{res?.work && w !== undefined && <p className="text-xs text-slate-500"><Search className="mr-1 inline" size={12} />Last operation: {w} {lbl}.</p>}</div>
      <div className="card lg:col-span-2"><h2 className="mb-3 font-medium">Disk blocks</h2>
        {disk.length ? <BlockGrid disk={disk} selected={sel} onToggle={toggle} last={last} /> : null}<div className="mt-3"><Legend /></div></div></div>
    <div className="card"><h2 className="mb-3 font-medium">{ALGOS[algo].name} structure</h2><StructView algo={algo} s={structs[algo]} last={last} />
      {algo !== 'bitmap' && <div className="mt-4"><BitmapView s={structs.bitmap} /></div>}</div></div>
}
