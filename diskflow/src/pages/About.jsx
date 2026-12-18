import { PageHead } from '../components/Ui.jsx'
export default function About() {
  const rows = [['Project', 'DiskFlow – Free Space Management Simulator'], ['Group number', '15'], ['Department', 'Computer Science and Information Technology'], ['Institution', 'Acropolis Institute of Technology and Research, Indore'], ['Subject', 'Operating Systems']]
  return <div className="max-w-2xl space-y-4"><PageHead title="About Project" /><div className="card"><dl className="space-y-2 text-sm">{rows.map(([k, v]) => <div key={k} className="flex gap-4"><dt className="w-32 shrink-0 text-slate-500">{k}</dt><dd>{v}</dd></div>)}</dl></div>
    <div className="card"><h2 className="mb-2 font-medium">Team members</h2><ul className="list-disc pl-5 text-sm">{['Anmol Mandlawdiya', 'Anurag Choudhary', 'Arvind Ruhela', 'Ayush Chouhan'].map((m) => <li key={m}>{m}</li>)}</ul></div></div>
}
