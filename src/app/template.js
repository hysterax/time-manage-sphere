'use client'
import { usePathname } from 'next/navigation'
import Navbar from '@/components/Layout/Navbar'
import Sidebar from '@/components/Layout/Sidebar'
import { SidebarProvider } from '@/context/SidebarContext'

// Routes where sidebar/navbar should NOT be shown
const noLayoutRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password', '/', '/auth']

export default function Template({ children }) {
  const pathname = usePathname()
  
  // Don't show sidebar/navbar on these routes
  if (noLayoutRoutes.some(route => pathname.startsWith(route))) {
    return children
  }
  
  // Show full layout for authenticated pages
  return (
    <SidebarProvider>
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <Navbar />
          <div className="container">
            {children}
          </div>
        </div>
      </div>
    </SidebarProvider>
  )
}