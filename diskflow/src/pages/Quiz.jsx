import { useState } from 'react'
import { useDisk } from '../store/DiskContext.jsx'
import { PageHead } from '../components/Ui.jsx'
const Q = [
  ['In a bitmap, what does a bit value of 0 usually mean?', ['Allocated', 'Free', 'Corrupted', 'Reserved'], 1, 'In this simulator and in most texts, 0 = free and 1 = allocated.'],
  ['How many bits does a bitmap need for a 1,024-block disk?', ['128', '1,024', '10', '2,048'], 1, 'One bit per block.'],
  ['First-fit in a bitmap chooses…', ['The largest free run', 'The smallest free run', 'The first run that is big enough', 'A random run'], 2, 'First-fit stops at the first sufficient run.'],
  ['Which method makes finding contiguous blocks easiest?', ['Bitmap', 'Linked list', 'Grouping', 'None'], 0, 'Adjacent bits show adjacent blocks directly.'],
  ['In a linked free list, where is the pointer to the next free block stored?', ['In a separate table', 'In the free block itself', 'In the file’s inode', 'In RAM only'], 1, 'Each free block holds the next pointer.'],
  ['What does the head pointer of a linked free list point to?', ['The last free block', 'The first free block', 'The biggest block', 'The boot block'], 1, 'Allocation takes blocks starting from the head.'],
  ['Allocating one block from a linked free list normally costs…', ['A scan of the whole list', 'Removing the head node', 'Rebuilding the list', 'Sorting the list'], 1, 'Only the head node is unlinked.'],
  ['What is the main drawback of the linked list method?', ['Needs a bit per block', 'Traversing is slow and contiguous space is hard to find', 'Cannot release blocks', 'Only works on SSDs'], 1, 'Reading the chain means many disk reads.'],
  ['In grouping, the last address in a group points to…', ['A random block', 'The next group', 'The bitmap', 'The root directory'], 1, 'It links to the block that stores the next group of addresses.'],
  ['Grouping is faster than a plain linked list for large requests because…', ['It uses compression', 'One group read gives many free addresses', 'It avoids pointers', 'It uses RAM only'], 1, 'Several addresses are retrieved per read.'],
  ['What must happen if you try to release a block that is already free?', ['Allocate it', 'Reject the request', 'Delete the disk', 'Ignore silently and double count'], 1, 'Releasing a free block would corrupt the free-space structure.'],
  ['Releasing a block in a linked free list is simplest when you…', ['Insert it at the head', 'Rebuild the list', 'Insert it in sorted order always', 'Delete the head'], 0, 'Insert at head is constant work.'],
  ['Which statement is true?', ['One method is always fastest', 'Performance depends on the operation and disk state', 'Bitmaps never use memory', 'Grouping has no pointers'], 1, 'Trade-offs differ by situation.'],
  ['The bitmap’s metadata size…', ['Shrinks as the disk fills', 'Is fixed by disk size', 'Is zero', 'Grows with file count'], 1, 'It is always 1 bit per block.'],
  ['What is another name for the bitmap method?', ['Bit vector', 'Inode table', 'Page table', 'FAT'], 0, 'Bitmap and bit vector are the same idea.']]
export default function Quiz() {
  const { QUIZ_KEY } = useDisk()
  const [best, setBest] = useState(() => Number(localStorage.getItem(QUIZ_KEY + ':best')) || 0)
  const [i, setI] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0), [done, setDone] = useState(false)
  const restart = () => { setI(0); setPick(null); setScore(0); setDone(false) }
  const next = () => { if (i + 1 === Q.length) { setDone(true); if (score > best) { setBest(score); localStorage.setItem(QUIZ_KEY + ':best', score) } } else { setI(i + 1); setPick(null) } }
  const choose = (k) => { if (pick !== null) return; setPick(k); if (k === Q[i][2]) setScore((s) => s + 1) }
  if (done) return <div className="card mx-auto max-w-lg text-center"><PageHead title="Quiz results" /><p className="text-4xl font-semibold">{score} / {Q.length}</p><p className="my-2 text-sm text-slate-500">{Math.round((score / Q.length) * 100)}% · best score {Math.max(best, score)}</p><button className="btn" onClick={restart}>Restart quiz</button></div>
  const [q, opts, ans, why] = Q[i]
  return <div className="mx-auto max-w-2xl space-y-4"><PageHead title="Quiz & Practice" sub={`Question ${i + 1} of ${Q.length} · Score ${score} · Best ${best}`} />
    <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-900"><div className="h-full bg-cyan-400 transition-all" style={{ width: `${(i / Q.length) * 100}%` }} /></div>
    <div className="card space-y-3"><p className="font-medium">{q}</p>
      {opts.map((o, k) => <button key={k} onClick={() => choose(k)} className={`w-full rounded-lg border p-3 text-left text-sm transition ${pick === null ? 'border-slate-300 hover:border-cyan-400 dark:border-white/15' : k === ans ? 'border-emerald-500 bg-emerald-500/15' : k === pick ? 'border-rose-500 bg-rose-500/15' : 'border-slate-300 opacity-60 dark:border-white/15'}`}>{o}</button>)}
      {pick !== null && <><p className="text-sm"><b>{pick === ans ? 'Correct. ' : 'Not quite. '}</b>{why}</p><button className="btn" onClick={next}>{i + 1 === Q.length ? 'See results' : 'Next question'}</button></>}</div></div>
}
