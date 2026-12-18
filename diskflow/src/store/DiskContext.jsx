import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { ALGOS, KEYS, buildAll, countFree, sampleDisk } from '../lib/disk.js'

const KEY = 'diskflow:v1', QUIZ_KEY = 'diskflow:quiz'
const Ctx = createContext(null)
export const useDisk = () => useContext(Ctx)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const emptyStats = () => ({ alloc: 0, release: 0, ok: 0, fail: 0, work: { bitmap: 0, linked: 0, grouping: 0 }, series: [] })

export function DiskProvider({ children }) {
  const [saved] = useState(load)
  const [disk, setDisk] = useState(() => (Array.isArray(saved?.disk) && saved.disk.length ? saved.disk : sampleDisk()))
  const [history, setHistory] = useState(saved?.history ?? [])
  const [stats, setStats] = useState(saved?.stats ?? emptyStats())
  const [settings, setSettings] = useState({ theme: 'dark', groupSize: 4, ...saved?.settings })
  const structs = useRef(buildAll(disk, settings.groupSize))
  const [last, setLast] = useState({ id: 0, kind: null, addrs: [] })
  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)

  useEffect(() => { document.documentElement.classList.toggle('dark', settings.theme === 'dark') }, [settings.theme])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ disk, history, stats, settings })) } catch { /* storage full or blocked */ } }, [disk, history, stats, settings])

  const toast = useCallback((msg, type = 'ok') => {
    const id = Math.random(); setToasts((t) => [...t, { id, msg, type }]); setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])
  const ask = (message) => new Promise((resolve) => setDialog({ message, resolve }))
  const answer = (v) => { dialog.resolve(v); setDialog(null) }

  const loadDisk = (d) => { structs.current = buildAll(d, settings.groupSize); setDisk(d); setLast({ id: Date.now(), kind: null, addrs: [] }) }
  const setGroupSize = (k) => { setSettings((s) => ({ ...s, groupSize: k })); structs.current = buildAll(disk, k) }
  const resetAll = () => { localStorage.removeItem(KEY); localStorage.removeItem(QUIZ_KEY); const d = sampleDisk(); structs.current = buildAll(d, 4); setDisk(d); setHistory([]); setStats(emptyStats()); setSettings({ theme: 'dark', groupSize: 4 }) }

  // kind: 'alloc' | 'release'. policy: 'bitmap' | 'linked' | 'grouping' | 'lowest' (which method chooses the blocks).
  // The chosen blocks are applied to ALL three structures so they always describe the same disk.
  function perform({ kind, algo = 'bitmap', n, addrs: given, policy }) {
    const P = policy || algo, size = disk.length, free = countFree(disk), S = structs.current
    const work = { bitmap: 0, linked: 0, grouping: 0 }
    const finish = (ok, error, addrs = [], newDisk) => {
      const entry = { id: Date.now() + Math.random(), time: new Date().toISOString(), op: kind === 'alloc' ? 'Allocate' : 'Release', algo: P === 'lowest' ? 'All' : ALGOS[P].name, addrs, count: addrs.length || n || 0, ok, error: error || '' }
      const d = newDisk || disk
      const used = d.length ? Math.round((100 * (d.length - countFree(d))) / d.length) : 0
      setHistory((h) => [entry, ...h].slice(0, 500))
      setStats((s) => ({ ...s, alloc: s.alloc + (kind === 'alloc' && ok ? 1 : 0), release: s.release + (kind === 'release' && ok ? 1 : 0), ok: s.ok + (ok ? 1 : 0), fail: s.fail + (ok ? 0 : 1),
        work: Object.fromEntries(KEYS.map((k) => [k, s.work[k] + work[k]])), series: [...s.series, { op: s.series.length + 1, used }].slice(-100) }))
      if (newDisk) { setDisk(newDisk); setLast({ id: Date.now(), kind, addrs }) }
      toast(ok ? `${entry.op} succeeded: block(s) ${addrs.join(', ')}` : error, ok ? 'ok' : 'err')
      return { ok, error, addrs, work }
    }
    let addrs
    if (kind === 'alloc') {
      if (given) {
        const bad = given.find((a) => disk[a] !== 0)
        if (bad !== undefined) return finish(false, `Block ${bad} is already allocated and cannot be allocated again.`, given)
        addrs = given; KEYS.forEach((k) => (work[k] = ALGOS[k].allocateAt(S[k], addrs).work))
      } else {
        if (!Number.isInteger(n) || n < 1) return finish(false, 'Enter a whole number of blocks (1 or more).')
        if (free === 0) return finish(false, 'The disk is completely allocated. Release some blocks first.')
        if (n > free) return finish(false, `Only ${free} free block(s) are available; cannot allocate ${n}.`)
        if (P === 'lowest') { addrs = []; for (let i = 0; i < size && addrs.length < n; i++) if (!disk[i]) addrs.push(i); KEYS.forEach((k) => (work[k] = ALGOS[k].allocateAt(S[k], addrs).work)) }
        else {
          const r = ALGOS[P].allocate(S[P], n); work[P] = r.work
          if (!r.addrs) return finish(false, r.error)
          addrs = r.addrs; KEYS.filter((k) => k !== P).forEach((k) => (work[k] = ALGOS[k].allocateAt(S[k], addrs).work))
        }
      }
      const nd = [...disk]; addrs.forEach((a) => (nd[a] = 1)); return finish(true, '', addrs, nd)
    }
    if (!given?.length) return finish(false, 'Select or enter at least one allocated block to release.')
    const bad = given.find((a) => !Number.isInteger(a) || a < 0 || a >= size)
    if (bad !== undefined) return finish(false, `Block ${bad} is not a valid address (0–${size - 1}).`, given)
    const free0 = given.find((a) => disk[a] === 0)
    if (free0 !== undefined) return finish(false, `Block ${free0} is already free and cannot be released.`, given)
    KEYS.forEach((k) => (work[k] = ALGOS[k].release(S[k], given).work))
    const nd = [...disk]; given.forEach((a) => (nd[a] = 0)); return finish(true, '', given, nd)
  }

  const value = { disk, structs: structs.current, history, stats, settings, setSettings, setGroupSize, last, perform, loadDisk, resetAll, toast, ask, answer, dialog, toasts,
    clearHistory: () => { setHistory([]); setStats(emptyStats()) }, QUIZ_KEY }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
