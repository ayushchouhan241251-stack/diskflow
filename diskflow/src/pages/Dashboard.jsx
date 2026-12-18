import { Link } from 'react-router-dom'
import { Database, CircleDot, HardDrive, Gauge, PlusCircle, MinusCircle } from 'lucide-react'
import { useDisk } from '../store/DiskContext.jsx'
import { countFree } from '../lib/disk.js'
import { Stat, PageHead, Empty } from '../components/Ui.jsx'
import { BlockGrid, Legend } from '../components/Views.jsx'
import { UsagePie, WorkBar } from '../components/Charts.jsx'
const CARDS = [['/bitmap', 'Bitmap Simulator', 'Bit per block, first-fit scan'], ['/linked', 'Linked List Simulator', 'Free blocks chained by pointers'], ['/grouping', 'Grouping Simulator', 'Addresses stored in groups'], ['/compare', 'Live Comparison', 'All three on one disk'], ['/steps', 'Step-by-Step', 'Watch each step explained'], ['/learn', 'Learning Center', 'Theory and examples']]
export default function Dashboard() {
  const { disk, stats, history, last } = useDisk(); const free = countFree(disk), used = disk.length - free, pct = disk.length ? Math.round((used / disk.length) * 100) : 0
  return <div className="space-y-6">
    <PageHead title="DiskFlow" sub="Free Space Management Simulator — see how an operating system tracks free disk blocks." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat icon={Database} label="Total blocks" value={disk.length} /><Stat icon={CircleDot} label="Free blocks" value={free} tone="text-emerald-400" />
      <Stat icon={HardDrive} label="Allocated blocks" value={used} tone="text-indigo-400" /><Stat icon={Gauge} label="Utilization" value={`${pct}%`} tone="text-purple-400" /></div>
    <div className="grid gap-4 sm:grid-cols-2"><Stat icon={PlusCircle} label="Allocation operations" value={stats.alloc} tone="text-emerald-400" /><Stat icon={MinusCircle} label="Release operations" value={stats.release} tone="text-rose-400" /></div>
    <div className="card"><div className="mb-2 flex justify-between text-sm"><span>Storage utilization</span><span>{pct}%</span></div>
      <div className="mb-4 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-900"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-700" style={{ width: `${pct}%` }} /></div>
      {disk.length ? <BlockGrid disk={disk} last={last} /> : <Empty>Disk has no blocks.</Empty>}<div className="mt-3"><Legend /></div></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card"><h2 className="mb-2 font-medium">Free vs allocated</h2><UsagePie free={free} used={used} /></div>
      <div className="card"><h2 className="mb-1 font-medium">Algorithm comparison</h2><p className="mb-2 text-xs text-slate-500">Cumulative work units (entries scanned / nodes traversed / groups read) across all operations. Different units, so compare trends, not absolutes.</p><WorkBar work={stats.work} /></div></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{CARDS.map(([to, t, d]) => <Link key={to} to={to} className="card transition hover:-translate-y-0.5 hover:border-cyan-400/60"><div className="font-medium">{t}</div><div className="text-sm text-slate-500">{d}</div></Link>)}</div>
    <div className="card"><h2 className="mb-3 font-medium">Recent activity</h2>{history.length ? <ul className="space-y-2 text-sm">{history.slice(0, 6).map((h) => <li key={h.id} className="flex justify-between gap-2"><span>{h.op} · {h.algo} · {h.count} block(s)</span><span className={h.ok ? 'text-emerald-500' : 'text-rose-500'}>{h.ok ? 'Success' : 'Failed'}</span></li>)}</ul> : <Empty>No operations yet. Open a simulator and allocate some blocks.</Empty>}</div></div>
}
