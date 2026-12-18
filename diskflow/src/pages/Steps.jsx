import { useEffect, useMemo, useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react'
import { useDisk } from '../store/DiskContext.jsx'
import { genSteps } from '../lib/steps.js'
import { parseAddrs, countFree } from '../lib/disk.js'
import { PageHead, Empty } from '../components/Ui.jsx'
import { BlockGrid } from '../components/Views.jsx'
export default function Steps() {
  const { disk, settings } = useDisk()
  const [algo, setAlgo] = useState('bitmap'), [kind, setKind] = useState('alloc'), [n, setN] = useState('3'), [txt, setTxt] = useState('0-1')
  const [steps, setSteps] = useState([]), [i, setI] = useState(0), [play, setPlay] = useState(false), [err, setErr] = useState('')
  const view = useMemo(() => disk, [disk])
  const start = () => {
    setPlay(false); setI(0); setErr('')
    if (kind === 'alloc') { const v = Number(n); if (!Number.isInteger(v) || v < 1) return setErr('Enter a whole number of blocks (1 or more).'); if (v > countFree(disk)) return setErr(`Only ${countFree(disk)} block(s) are free.`); setSteps(genSteps(algo, kind, v, disk, settings.groupSize)) }
    else { const p = parseAddrs(txt, disk.length); if (p.error) return setErr(p.error); const bad = p.addrs.find((a) => !disk[a]); if (bad !== undefined) return setErr(`Block ${bad} is already free.`); setSteps(genSteps(algo, kind, p.addrs, disk, settings.groupSize)) }
  }
  useEffect(() => { if (!play) return; const t = setInterval(() => setI((x) => { if (x >= steps.length - 1) { setPlay(false); return x } return x + 1 }), 900); return () => clearInterval(t) }, [play, steps.length])
  const cur = steps[i]
  return <div className="space-y-6"><PageHead title="Step-by-Step Execution" sub="A teaching replay on a copy of the current disk. It does not change your real disk." />
    <div className="card grid gap-3 md:grid-cols-5">
      <select className="input" value={algo} onChange={(e) => setAlgo(e.target.value)}><option value="bitmap">Bitmap</option><option value="linked">Linked List</option><option value="grouping">Grouping</option></select>
      <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}><option value="alloc">Allocate</option><option value="release">Release</option></select>
      {kind === 'alloc' ? <input className="input" type="number" min="1" value={n} onChange={(e) => setN(e.target.value)} /> : <input className="input" value={txt} onChange={(e) => setTxt(e.target.value)} />}
      <button className="btn md:col-span-2" onClick={start}>Prepare steps</button>{err && <p className="text-sm text-rose-500 md:col-span-5">{err}</p>}</div>
    {cur ? <div className="card space-y-4"><div className="flex flex-wrap items-center gap-2">
      <button className="btn btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}><SkipBack size={16} />Previous</button>
      {play ? <button className="btn" onClick={() => setPlay(false)}><Pause size={16} />Pause</button> : <button className="btn" onClick={() => { if (i >= steps.length - 1) setI(0); setPlay(true) }}><Play size={16} />Play</button>}
      <button className="btn btn-ghost" disabled={i >= steps.length - 1} onClick={() => setI(i + 1)}>Next<SkipForward size={16} /></button>
      <button className="btn btn-ghost" onClick={() => { setPlay(false); setI(0) }}><RotateCcw size={16} />Reset</button><span className="ml-auto text-sm">Step {i + 1} of {steps.length}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-900"><div className="h-full bg-cyan-400 transition-all" style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>
      <p className="rounded-xl bg-indigo-500/10 p-4 text-sm">{cur.text}</p><BlockGrid disk={view} hl={cur.hl} /><p className="text-xs text-slate-500">Amber outline = block, node or group being processed in this step.</p></div>
      : <Empty>Choose an algorithm and operation, then press “Prepare steps”.</Empty>}</div>
}
