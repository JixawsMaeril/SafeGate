import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { AppProvider } from './context/AppContext'
import DashboardPage from './pages/DashboardPage'
import PermitDetailPage from './pages/PermitDetailPage'
import PermitFormPage from './pages/PermitFormPage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/permits/new" element={<PermitFormPage />} />
            <Route path="/permits/:id/edit" element={<PermitFormPage />} />
            <Route path="/permits/:id" element={<PermitDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  )
}
