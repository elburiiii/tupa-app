import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAuth } from './auth/RequireAuth'
import { RequireOnboarded } from './auth/RequireOnboarded'
import { Layout } from './components/Layout'
import { LanguageProvider } from './i18n/LanguageProvider'
import { ContractsPage } from './pages/ContractsPage'
import { EditContractPage } from './pages/EditContractPage'
import { LoginPage } from './pages/LoginPage'
import { NewContractPage } from './pages/NewContractPage'
import { NewPasswordPage } from './pages/NewPasswordPage'
import { SettingsPage } from './pages/SettingsPage'
import { UploadPage } from './pages/UploadPage'
import { WelcomePage } from './pages/WelcomePage'

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<Layout />}>
                <Route path="welcome" element={<WelcomePage />} />
                <Route path="new-password" element={<NewPasswordPage />} />
              </Route>
              <Route element={<Layout tabs />}>
                <Route element={<RequireOnboarded />}>
                  <Route index element={<ContractsPage />} />
                  <Route path="upload" element={<UploadPage />} />
                  <Route path="contracts/new" element={<NewContractPage />} />
                  <Route path="contracts/:id" element={<EditContractPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  )
}
