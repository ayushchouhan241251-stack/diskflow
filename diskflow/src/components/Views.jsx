import { ArrowRight } from 'lucide-react'
import { linkedList } from '../lib/linkedList.js'

export function BlockGrid({ disk, selected = [], onToggle, last, hl = [] }) {
  return <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(34px,1fr))' }}>
    {disk.map((b, i) => {
      const flashing = last?.addrs.includes(i), on = hl.includes(i), sel = selected.includes(i)
      return <button key={flashing ? `${i}-${last.id}` : i} onClick={() => onToggle?.(i)} title={`Block ${i}: ${b ? 'allocated (1)' : 'free (0)'}`}
        className={`blk grid aspect-square place-items-center rounded-md border text-[10px] font-medium ${b ? 'border-indigo-400/60 bg-indigo-500 text-white' : 'border-emerald-400/50 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'} ${flashing ? 'flash' : ''} ${sel ? 'ring-2 ring-fuchsia-400' : ''} ${on ? 'ring-2 ring-amber-400 scale-110' : ''}`}>{i}</button>
    })}</div>
}
export const Legend = () => <div className="flex gap-4 text-xs text-slate-500"><span><b className="text-emerald-500">■</b> Free (0)</span><span><b className="text-indigo-500">■</b> Allocated (1)</span><span><b className="text-fuchsia-400">■</b> Selected</span></div>

export function BitmapView({ s }) {
  const str = s.bits.join('')
  return <div><div className="mb-1 text-xs text-slate-500">Bit vector (bit i = block i)</div>
    <div className="break-all rounded-lg bg-slate-100 p-3 font-mono text-sm tracking-wider dark:bg-navy-900">{str.match(/.{1,8}/g)?.join(' ') || '(empty)'}</div></div>
}
export function LinkedView({ s, last, limit = 40 }) {
  const arr = linkedList.toArray(s)
  return <div><div className="mb-2 flex flex-wrap items-center gap-1 text-xs">
    <span className="rounded-md bg-cyan-500 px-2 py-1 font-semibold text-white">HEAD</span><ArrowRight size={14} />
    {arr.slice(0, limit).map((a) => (<span key={last?.kind === 'release' && last.addrs.includes(a) ? `${a}-${last.id}` : a} className={`flex items-center gap-1 ${last?.kind === 'release' && last.addrs.includes(a) ? 'flash' : ''}`}>
      <span className="rounded-md border border-emerald-400/60 bg-emerald-500/15 px-2 py-1 font-mono">{a}</span><ArrowRight size={14} /></span>))}
    {arr.length > limit && <span>… +{arr.length - limit} more →</span>}<span className="rounded-md bg-slate-500/30 px-2 py-1 font-mono">NULL</span></div>
    {!arr.length && <p className="text-xs text-amber-500">List is empty: head = NULL (disk is full).</p>}
    {last?.kind === 'alloc' && <div key={last.id} className="ghost mt-1 text-xs text-rose-400 line-through">removed: {last.addrs.slice(0, 12).join(', ')}</div>}</div>
}
export function GroupView({ s, limit = 12 }) {
  return <div className="space-y-2">{s.groups.slice(0, limit).map((g, i) => (
    <div key={i} className="flex flex-wrap items-center gap-1 rounded-lg border border-purple-400/40 bg-purple-500/10 p-2 text-xs">
      <span className="mr-1 font-semibold">Group {i} (home {g[0]})</span>
      {g.slice(1).map((a) => <span key={a} className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono">{a}</span>)}
      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5">→ next: {s.groups[i + 1] ? `block ${s.groups[i + 1][0]}` : 'NULL'}</span></div>))}
    {s.groups.length > limit && <p className="text-xs text-slate-500">… +{s.groups.length - limit} more groups</p>}
    {!s.groups.length && <p className="text-xs text-amber-500">No groups: the disk has no free blocks.</p>}
    <p className="text-xs text-slate-500">Group size k = {s.k} slots: home block + up to {s.k - 1} more addresses, and the last slot points to the next group.</p></div>
}
export const StructView = ({ algo, s, last }) => algo === 'bitmap' ? <BitmapView s={s} /> : algo === 'linked' ? <LinkedView s={s} last={last} /> : <GroupView s={s} />
