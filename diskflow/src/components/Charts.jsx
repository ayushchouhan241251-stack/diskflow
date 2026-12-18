import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts'
const H = ({ children }) => <div style={{ height: 240 }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
export const UsagePie = ({ free, used }) => <H><PieChart><Pie data={[{ name: 'Free', v: free }, { name: 'Allocated', v: used }]} dataKey="v" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
  <Cell fill="#10b981" /><Cell fill="#6366f1" /></Pie><Tooltip /><Legend /></PieChart></H>
export const WorkBar = ({ work }) => <H><BarChart data={[{ n: 'Bitmap', v: work.bitmap }, { n: 'Linked List', v: work.linked }, { n: 'Grouping', v: work.grouping }]}>
  <CartesianGrid strokeDasharray="3 3" opacity={0.2} /><XAxis dataKey="n" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="v" name="Total work units" radius={[6, 6, 0, 0]}>
  <Cell fill="#22d3ee" /><Cell fill="#6366f1" /><Cell fill="#a855f7" /></Bar></BarChart></H>
export const UtilLine = ({ series }) => <H><LineChart data={series}><CartesianGrid strokeDasharray="3 3" opacity={0.2} /><XAxis dataKey="op" /><YAxis domain={[0, 100]} unit="%" /><Tooltip />
  <Line type="monotone" dataKey="used" name="Utilization" stroke="#22d3ee" strokeWidth={2} dot={false} /></LineChart></H>
export const OpsBar = ({ data }) => <H><BarChart data={data}><CartesianGrid strokeDasharray="3 3" opacity={0.2} /><XAxis dataKey="n" /><YAxis allowDecimals={false} /><Tooltip /><Legend />
  <Bar dataKey="ok" name="Successful" fill="#10b981" radius={[6, 6, 0, 0]} /><Bar dataKey="fail" name="Failed" fill="#f43f5e" radius={[6, 6, 0, 0]} /></BarChart></H>
