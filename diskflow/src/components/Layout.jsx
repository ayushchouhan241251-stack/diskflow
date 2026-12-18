import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { LayoutDashboard, Grid3x3, Link2, Layers, Columns3, StepForward, BarChart3, History, BookOpen, HelpCircle, Settings, Info, Menu, Sun, Moon, HardDrive } from 'lucide-react'
import { useDisk } from '../store/DiskContext.jsx'
import { Toasts, Confirm } from './Ui.jsx'

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/bitmap', 'Bitmap Simulator', Grid3x3], ['/linked', 'Linked List Simulator', Link2], ['/grouping', 'Grouping Simulator', Layers],
  ['/compare', 'Live Comparison', Columns3], ['/steps', 'Step-by-Step Execution', StepForward], ['/analytics', 'Storage Analytics', BarChart3], ['/history', 'Operation History', History],
  ['/learn', 'Learning Center', BookOpen], ['/quiz', 'Quiz & Practice', HelpCircle], ['/settings', 'Settings', Settings], ['/about', 'About Project', Info]]

export default function Layout({ children }) {
  const { settings, setSettings, toasts, dialog, answer } = useDisk()
  const [open, setOpen] = useState(false); const loc = useLocation()
  return <div className="min-h-screen lg:flex">
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform dark:border-white/10 dark:bg-navy-900 lg:static lg:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
      <div className="mb-6 flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white"><HardDrive size={20} /></span>
        <div><div className="font-semibold leading-tight">DiskFlow</div><div className="text-[11px] text-slate-500">Free Space Management Simulator</div></div></div>
      <nav className="space-y-1">{NAV.map(([to, label, I]) => (
        <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'}`}><I size={17} />{label}</NavLink>))}</nav>
    </aside>
    {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-navy-950/80">
        <button className="btn btn-ghost lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={18} /></button><span className="hidden text-sm text-slate-500 lg:block">Group 15 · Operating Systems</span>
        <button className="btn btn-ghost" onClick={() => setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))}>{settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{settings.theme === 'dark' ? 'Light' : 'Dark'}</button></header>
      <main key={loc.pathname} className="page mx-auto max-w-7xl p-4 md:p-6">{children}</main></div>
    <Toasts toasts={toasts} /><Confirm dialog={dialog} answer={answer} /></div>
}
