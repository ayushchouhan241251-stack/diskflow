import { CheckCircle2, XCircle } from 'lucide-react'
export const Stat = ({ icon: I, label, value, tone = 'text-cyan-400' }) => (
  <div className="card flex items-center gap-4"><I className={tone} size={26} /><div><div className="text-2xl font-semibold tabular-nums">{value}</div><div className="text-xs text-slate-500 dark:text-slate-400">{label}</div></div></div>)
export const PageHead = ({ title, sub }) => (<div className="mb-6"><h1 className="h1">{title}</h1>{sub && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sub}</p>}</div>)
export const Empty = ({ children }) => <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-white/15">{children}</div>
export const ResultBanner = ({ res }) => !res ? null : (
  <div className={`flex gap-2 rounded-xl p-3 text-sm ${res.ok ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-600 dark:text-rose-300'}`}>
    {res.ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}<div>{res.ok ? `Success: blocks ${res.addrs.join(', ')}.` : res.error}
      <div className="text-xs opacity-80">Work done — Bitmap: {res.work.bitmap} entries · Linked List: {res.work.linked} nodes · Grouping: {res.work.grouping} groups</div></div></div>)
export function Toasts({ toasts }) {
  return <div className="fixed bottom-4 right-4 z-50 space-y-2">{toasts.map((t) => (
    <div key={t.id} className={`page max-w-xs rounded-lg px-4 py-2 text-sm text-white shadow-lg ${t.type === 'ok' ? 'bg-emerald-600' : 'bg-rose-600'}`}>{t.msg}</div>))}</div>
}
export function Confirm({ dialog, answer }) {
  if (!dialog) return null
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><div className="card max-w-sm"><p className="mb-4 text-sm">{dialog.message}</p>
    <div className="flex justify-end gap-2"><button className="btn btn-ghost" onClick={() => answer(false)}>Cancel</button><button className="btn btn-danger" onClick={() => answer(true)}>Confirm</button></div></div></div>
}
