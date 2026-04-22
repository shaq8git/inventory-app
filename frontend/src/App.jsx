import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { NavigationProvider } from './contexts/NavigationContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import LoginPage from './components/auth/LoginPage'
import AppShell from './components/layout/AppShell'
import DashboardPage from './components/pages/DashboardPage'
import ItemsPage from './components/pages/ItemsPage'
import { CategoriesPage, SuppliersPage } from './components/pages/SetupPages'
import RequisitionsPage from './components/pages/RequisitionsPage'
import UsersPage from './components/pages/UsersPage'

function AppRoutes() {
  return (
    <NavigationProvider>
      <AppShell>
        <Routes>
          <Route path="/dashboard"              element={<DashboardPage/>} />
          <Route path="/basic-setup/items"      element={<ProtectedRoute roles={['admin','manager']}><ItemsPage/></ProtectedRoute>} />
          <Route path="/basic-setup/categories" element={<ProtectedRoute roles={['admin']}><CategoriesPage/></ProtectedRoute>} />
          <Route path="/basic-setup/suppliers"  element={<ProtectedRoute roles={['admin']}><SuppliersPage/></ProtectedRoute>} />
          <Route path="/transactions"           element={<RequisitionsPage/>} />
          <Route path="/users"                  element={<ProtectedRoute roles={['admin']}><UsersPage/></ProtectedRoute>} />
          <Route path="*"                       element={<Navigate to="/dashboard" replace/>} />
        </Routes>
      </AppShell>
    </NavigationProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/*" element={
            <ProtectedRoute>
              <AppRoutes/>
            </ProtectedRoute>
          }/>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
