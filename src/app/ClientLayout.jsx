'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Layout/Navbar'
import Sidebar from '@/components/Layout/Sidebar'
import { AuthProvider } from '@/context/AuthContext'
import { TaskProvider } from '@/context/TaskContext'

export default function ClientLayout({ children }) {
  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith('/auth')
  const isHomePage = pathname === '/'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Remove body class logic since we're not using body padding anymore
  useEffect(() => {
    if (isAuthPage || isHomePage) {
      document.body.classList.add('no-navbar')
      document.body.classList.remove('with-navbar', 'has-sidebar')
    } else {
      document.body.classList.add('with-navbar', 'has-sidebar')
      document.body.classList.remove('no-navbar')
    }
  }, [isAuthPage, isHomePage])

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed)
  }

  return (
    <AuthProvider>
      <TaskProvider>
        {isAuthPage ? (
          <div className="auth-layout">
            <main className="auth-content">
              {children}
            </main>
          </div>
        ) : isHomePage ? (
          <div className="home-layout">
            {children}
          </div>
        ) : (
          <div className="app-container">
            <Sidebar collapsed={sidebarCollapsed} toggleSidebar={toggleSidebar} />
            <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
              <Navbar />
              <main className="container">
                {children}
              </main>
            </div>
          </div>
        )}
      </TaskProvider>
    </AuthProvider>
  )
}