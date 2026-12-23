import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PortfolioPage from './pages/PortfolioPage.jsx'

// The admin CMS (and the Supabase SDK it needs) is downloaded only when someone opens /admin.
const AdminApp = lazy(() => import('./AdminApp.jsx'))

function App({ initialData }) {
  return (
    <Routes>
      <Route path="/" element={<PortfolioPage initialData={initialData} />} />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<div className="route-loading" role="status">Loading admin...</div>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
