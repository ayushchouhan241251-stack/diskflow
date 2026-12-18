import { useDisk } from '../store/DiskContext.jsx'
import { countFree } from '../lib/disk.js'
import { PageHead, Stat, Empty } from '../components/Ui.jsx'
import { UsagePie, WorkBar, UtilLine, OpsBar } from '../components/Charts.jsx'
import { Database, CircleDot, HardDrive, Gauge, CheckCircle2, XCircle } from 'lucide-react'
export default function Analytics() {
  const { disk, stats, history } = useDisk(); const free = countFree(disk), used = disk.length - free
  const c = (op, ok) => history.filter((h) => h.op === op && h.ok === ok).length
  return <div className="space-y-6"><PageHead title="Storage Analytics" sub="Charts update after every operation." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><Stat icon={Database} label="Disk capacity (blocks)" value={disk.length} /><Stat icon={CircleDot} label="Free" value={free} tone="text-emerald-400" /><Stat icon={HardDrive} label="Allocated" value={used} tone="text-indigo-400" />
      <Stat icon={Gauge} label="Utilization" value={`${disk.length ? Math.round((used / disk.length) * 100) : 0}%`} tone="text-purple-400" /><Stat icon={CheckCircle2} label="Successful operations" value={stats.ok} tone="text-emerald-400" /><Stat icon={XCircle} label="Failed operations" value={stats.fail} tone="text-rose-400" /></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card"><h2 className="mb-2 font-medium">Free vs allocated</h2><UsagePie free={free} used={used} /></div>
      <div className="card"><h2 className="mb-2 font-medium">Allocation and release history</h2><OpsBar data={[{ n: 'Allocate', ok: c('Allocate', true), fail: c('Allocate', false) }, { n: 'Release', ok: c('Release', true), fail: c('Release', false) }]} /></div>
      <div className="card"><h2 className="mb-2 font-medium">Utilization after each operation</h2>{stats.series.length ? <UtilLine series={stats.series} /> : <Empty>Run an operation to see the trend.</Empty>}</div>
      <div className="card"><h2 className="mb-1 font-medium">Cumulative work per algorithm</h2><p className="mb-2 text-xs text-slate-500">Entries scanned, nodes traversed and groups read are different units.</p><WorkBar work={stats.work} /></div></div></div>
}
