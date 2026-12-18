import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Simulator from './pages/Simulator.jsx'
import Compare from './pages/Compare.jsx'
import Steps from './pages/Steps.jsx'
import Analytics from './pages/Analytics.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import Learn from './pages/Learn.jsx'
import Quiz from './pages/Quiz.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import About from './pages/About.jsx'
export default function App() {
  return <Layout><Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/bitmap" element={<Simulator algo="bitmap" />} />
    <Route path="/linked" element={<Simulator algo="linked" />} />
    <Route path="/grouping" element={<Simulator algo="grouping" />} />
    <Route path="/compare" element={<Compare />} /><Route path="/steps" element={<Steps />} />
    <Route path="/analytics" element={<Analytics />} /><Route path="/history" element={<HistoryPage />} />
    <Route path="/learn" element={<Learn />} /><Route path="/quiz" element={<Quiz />} />
    <Route path="/settings" element={<SettingsPage />} /><Route path="/about" element={<About />} />
    <Route path="*" element={<Dashboard />} /></Routes></Layout>
}
