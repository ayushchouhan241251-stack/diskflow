import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { useDisk } from '../store/DiskContext.jsx'
import { PageHead, Empty } from '../components/Ui.jsx'
export default function HistoryPage() {
  const { history, clearHistory, ask, toast } = useDisk()
  const [q, setQ] = useState(''), [a, setA] = useState('All'), [o, setO] = useState('All')
  const rows = history.filter((h) => (a === 'All' || h.algo === a) && (o === 'All' || h.op === o) && `${h.op} ${h.algo} ${h.addrs.join(' ')} ${h.error}`.toLowerCase().includes(q.toLowerCase()))
  const exportCsv = () => {
    if (!rows.length) return toast('Nothing to export.', 'err')
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
    const csv = ['Operation,Algorithm,Blocks,Count,Time,Status,Error', ...rows.map((h) => [h.op, h.algo, h.addrs.join(' '), h.count, h.time, h.ok ? 'Success' : 'Failure', h.error].map(esc).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const el = document.createElement('a'); el.href = url; el.download = 'diskflow-history.csv'; el.click(); URL.revokeObjectURL(url)
  }
  return <div className="space-y-4"><PageHead title="Operation History" sub="Saved in your browser. Last 500 operations are kept." />
    <div className="card flex flex-wrap gap-2"><input className="input max-w-xs" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="input w-auto" value={a} onChange={(e) => setA(e.target.value)}>{['All', 'Bitmap', 'Linked List', 'Grouping'].map((x) => <option key={x}>{x}</option>)}</select>
      <select className="input w-auto" value={o} onChange={(e) => setO(e.target.value)}>{['All', 'Allocate', 'Release'].map((x) => <option key={x}>{x}</option>)}</select>
      <button className="btn btn-ghost" onClick={exportCsv}><Download size={16} />Export CSV</button>
      <button className="btn btn-danger" onClick={async () => { if (!history.length) return toast('History is already empty.', 'err'); if (await ask('Clear all history and statistics?')) clearHistory() }}><Trash2 size={16} />Clear history</button></div>
    {rows.length ? <div className="card overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b border-slate-300 dark:border-white/10">{['Time', 'Operation', 'Algorithm', 'Blocks', 'Count', 'Status', 'Error'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{rows.map((h) => <tr key={h.id} className="border-b border-slate-200 dark:border-white/5"><td className="p-2">{new Date(h.time).toLocaleString()}</td><td className="p-2">{h.op}</td><td className="p-2">{h.algo}</td><td className="max-w-[200px] truncate p-2" title={h.addrs.join(', ')}>{h.addrs.join(', ') || '—'}</td><td className="p-2">{h.count}</td>
        <td className={`p-2 ${h.ok ? 'text-emerald-500' : 'text-rose-500'}`}>{h.ok ? 'Success' : 'Failure'}</td><td className="p-2">{h.error}</td></tr>)}</tbody></table></div>
      : <Empty>{history.length ? 'No operations match your filters.' : 'No operations recorded yet.'}</Empty>}</div>
}
