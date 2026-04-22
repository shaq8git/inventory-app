import { createContext, useContext, useState, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const NavigationContext = createContext(null)

// Map path prefixes → sidebar section keys
const PATH_MAP = {
  '/dashboard':            { section: null,          page: 'dashboard' },
  '/basic-setup/items':    { section: 'basic-setup', page: 'items' },
  '/basic-setup/categories':{ section: 'basic-setup',page: 'categories' },
  '/basic-setup/suppliers':{ section: 'basic-setup', page: 'suppliers' },
  '/transactions':         { section: 'transactions',page: 'requisitions' },
  '/users':                { section: 'users',       page: 'users' },
}

function pathToNav(pathname) {
  for (const [prefix, nav] of Object.entries(PATH_MAP)) {
    if (pathname.startsWith(prefix)) return nav
  }
  return { section: null, page: 'dashboard' }
}

export function NavigationProvider({ children }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [expandedSections, setExpandedSections] = useState(() => {
    const { section } = pathToNav(location.pathname)
    return section ? new Set([section]) : new Set()
  })

  const { section: activeSection, page: activePage } = pathToNav(location.pathname)

  const toggleSection = useCallback((key) => {
    setExpandedSections(prev => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }, [])

  const goTo = useCallback((path) => {
    navigate(path)
  }, [navigate])

  return (
    <NavigationContext.Provider value={{
      activePage,
      activeSection,
      expandedSections,
      toggleSection,
      goTo,
    }}>
      {children}
    </NavigationContext.Provider>
  )
}

export const useNavigation = () => {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useNavigation must be inside NavigationProvider')
  return ctx
}
