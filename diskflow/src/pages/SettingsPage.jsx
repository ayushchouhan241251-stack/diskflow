import { useState } from 'react'
import { useDisk } from '../store/DiskContext.jsx'
import { makeDisk, SCENARIOS } from '../lib/disk.js'
import { PageHead } from '../components/Ui.jsx'
export default function SettingsPage() {
  const { disk, settings, setSettings, setGroupSize, loadDisk, resetAll, ask, toast } = useDisk()
  const [size, setSize] = useState(String(disk.length)), [pct, setPct] = useState(40)
  const sz = () => { const v = Number(size); if (!Number.isInteger(v) || v < 4 || v > 256) { toast('Disk size must be a whole number from 4 to 256.', 'err'); return null } return v }
  const gen = async (d, msg) => { if (d && (await ask('Replace the current disk? Allocation state will be overwritten.'))) { loadDisk(d); toast(msg) } }
  return <div className="space-y-6"><PageHead title="Settings" sub="Preferences and the random disk generator. All three algorithms start from the same generated disk." />
    <div className="card space-y-3"><h2 className="font-medium">Preferences</h2>
      <div className="flex items-center gap-3 text-sm">Theme<button className="btn btn-ghost" onClick={() => setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))}>Switch to {settings.theme === 'dark' ? 'light' : 'dark'}</button></div>
      <div className="text-sm">Grouping group size (k): {settings.groupSize}<input type="range" min="2" max="8" value={settings.groupSize} onChange={(e) => setGroupSize(Number(e.target.value))} className="block w-64" /></div></div>
    <div className="card space-y-3"><h2 className="font-medium">Random disk generator</h2>
      <div className="grid gap-3 md:grid-cols-3"><div><label className="text-xs">Disk size (4–256)</label><input className="input" type="number" value={size} onChange={(e) => setSize(e.target.value)} /></div>
        <div><label className="text-xs">Allocated share: {pct}%</label><input type="range" min="0" max="100" value={pct} onChange={(e) => setPct(Number(e.target.value))} className="w-full" /></div></div>
      <div className="flex flex-wrap gap-2"><button className="btn" onClick={() => { const v = sz(); v && gen(makeDisk(v, pct / 100), 'Random disk generated.') }}>Generate random allocation</button>
        <button className="btn btn-ghost" onClick={() => { const v = sz(); v && gen(makeDisk(v, 0), 'Disk reset to empty.') }}>Reset disk (all free)</button></div>
      <div><div className="mb-1 text-xs">Predefined scenarios</div><div className="flex flex-wrap gap-2">{Object.entries(SCENARIOS).map(([k, f]) => <button key={k} className="btn btn-ghost" onClick={() => { const v = sz(); v && gen(f(v), `Loaded: ${k}`) }}>{k}</button>)}</div></div></div>
    <div className="card"><h2 className="mb-2 font-medium">Data</h2><p className="mb-3 text-sm text-slate-500">Everything is stored only in this browser (LocalStorage). No sensitive data is saved.</p>
      <button className="btn btn-danger" onClick={async () => { if (await ask('Delete ALL saved data (disk, history, quiz, settings)?')) { resetAll(); toast('All data reset.') } }}>Reset all data</button></div></div>
}
