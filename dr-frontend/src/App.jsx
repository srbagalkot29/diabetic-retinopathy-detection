import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import DetectionPage from './pages/DetectionPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ModelPage from './pages/ModelPage.jsx'
import HowItWorksPage from './pages/HowItWorksPage.jsx'
import DisclaimerPage from './pages/DisclaimerPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index            element={<HomePage />} />
        <Route path="detection" element={<DetectionPage />} />
        <Route path="about"     element={<AboutPage />} />
        <Route path="model"     element={<ModelPage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="disclaimer"   element={<DisclaimerPage />} />
        <Route path="*"            element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
