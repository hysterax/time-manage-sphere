'use client'
import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import styles from './Navbar.module.css'

export default function Navbar({ sidebarCollapsed }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Hide navbar on root and auth pages
  const hideNavbarPages = ['/', '/auth/login', '/auth/register', '/auth/forgot-password']
  const shouldShowNavbar = !hideNavbarPages.includes(pathname)

  // Function to handle logo click
  const handleLogoClick = (e) => {
    e.preventDefault()
    
    if (user) {
      router.push('/dashboard')
    } else {
      router.push('/')
    }
  }

  // Function to get page title based on current path
  const getPageTitle = () => {
    const titles = {
      '/dashboard': 'Dashboard',
      '/calendar': 'Calendar',
      '/focus-timer': 'Focus Timer',
      '/time-tracker': 'Time Tracker',
      '/goals': 'Goals',
      '/analytics': 'Analytics',
      '/settings': 'Settings',
    }
    
    return titles[pathname] || ''
  }

  // If we shouldn't show navbar, return null
  if (!shouldShowNavbar) {
    return null
  }

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''} ${sidebarCollapsed ? styles.sidebarCollapsed : ''}`}>
      <div className={styles.container}>
        {/* Logo in Navbar */}
        <div className={styles.logo}>
          <a 
            href={user ? '/dashboard' : '/'}
            onClick={handleLogoClick}
            className={styles.logoLink}
          >
            <div className={styles.logoIcon}>
              <div className={styles.logoSphere}></div>
            </div>
            <span className={styles.logoText}>
              Time<span className={styles.logoAccent}>Sphere</span>
            </span>
          </a>
        </div>

        {/* Page Title - Shows current page */}
        <div className={styles.pageTitle}>
          {getPageTitle()}
        </div>

        {/* Desktop Menu */}
        <div className={styles.desktopMenu}>
          {user ? (
            <>
              {/* Settings Button */}
              <Link href="/settings" className={styles.settingsBtn} title="Settings">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19.4 15C19.2665 15.3065 19.133 15.613 18.9996 15.9195C18.9495 16.0367 18.8993 16.154 18.8492 16.2712C18.654 16.7368 18.4587 17.2023 18.2635 17.6679C18.1823 17.8677 18.101 18.0675 18.0198 18.2673C17.957 18.4199 17.8941 18.5726 17.8313 18.7252C17.6345 19.1845 17.4377 19.6438 17.2409 20.1031C17.1599 20.2913 17.0788 20.4795 16.9978 20.6678C16.9445 20.7913 16.8912 20.9149 16.8379 21.0385C16.7222 21.312 16.6065 21.5855 16.4908 21.859L16.2101 22.51C16.1378 22.68 16.0655 22.85 15.9932 23.02L15.8 23.5H8.2L8.00683 23.02C7.93454 22.85 7.86225 22.68 7.78996 22.51L7.50922 21.859C7.39352 21.5855 7.27781 21.312 7.16211 21.0385C7.10884 20.9149 7.05556 20.7913 7.00229 20.6678C6.92122 20.4795 6.84015 20.2913 6.75908 20.1031C6.56228 19.6438 6.36547 19.1845 6.16867 18.7252C6.10588 18.5726 6.0431 18.4199 5.98031 18.2673C5.89902 18.0675 5.81773 17.8677 5.73644 17.6679C5.54129 17.2023 5.34614 16.7368 5.15099 16.2712C5.10086 16.154 5.05073 16.0367 5.0006 15.9195C4.86716 15.613 4.73372 15.3065 4.19997 14.0805C4.14984 13.9633 4.09971 13.846 4.04958 13.7288C3.85443 13.2632 3.65928 12.7977 3.46413 12.3321C3.38284 12.1323 3.30155 11.9325 3.22026 11.7327C3.15748 11.5801 3.09469 11.4274 3.0319 11.2748C2.8351 10.8155 2.63829 10.3562 2.44149 9.89692C2.36042 9.70867 2.27935 9.52045 2.19828 9.33218C2.14501 9.20866 2.09174 9.08515 2.03846 8.96163C1.92276 8.68813 1.80705 8.41464 1.69135 8.14114L1.41061 7.49003C1.33832 7.32001 1.26603 7.15 1.19374 6.97998L1 6.5H23L22.8068 6.97998C22.7345 7.15 22.6622 7.32001 22.5899 7.49003L22.3092 8.14114C22.1935 8.41464 22.0778 8.68813 21.9621 8.96163C21.9088 9.08515 21.8555 9.20866 21.8023 9.33218C21.7212 9.52045 21.6401 9.70867 21.559 9.89692C21.3622 10.3562 21.1654 10.8155 20.9686 11.2748C20.9058 11.4274 20.843 11.5801 20.7803 11.7327C20.699 11.9325 20.6177 12.1323 20.5364 12.3321C20.3412 12.7977 20.1461 13.2632 19.9509 13.7288C19.9008 13.846 19.8507 13.9633 19.8006 14.0805C19.6671 14.387 19.5337 14.6935 19.4003 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
              
              <div className={styles.userMenu}>
                <span className={styles.userName}>Hi, {user.name}</span>
                <button onClick={logout} className={styles.logoutBtn}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login" className={styles.navLink}>
                Sign In
              </Link>
              <Link href="/auth/register" className={styles.primaryBtn}>
                Get Started Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className={styles.menuButton}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`${styles.menuIcon} ${isMenuOpen ? styles.open : ''}`}></span>
        </button>

        {/* Mobile Menu */}
        <div className={`${styles.mobileMenu} ${isMenuOpen ? styles.open : ''}`}>
          {user ? (
            <>
              <Link href="/settings" className={styles.mobileNavLink} onClick={() => setIsMenuOpen(false)}>
                Settings
              </Link>
              
              <div className={styles.mobileUserInfo}>
                <p>Signed in as <strong>{user.name}</strong></p>
                <p className={styles.userEmail}>{user.email}</p>
              </div>
              
              <button onClick={() => { logout(); setIsMenuOpen(false); }} className={styles.mobileLogoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className={styles.mobileNavLink} onClick={() => setIsMenuOpen(false)}>
                Sign In
              </Link>
              <Link href="/auth/register" className={styles.mobilePrimaryBtn} onClick={() => setIsMenuOpen(false)}>
                Get Started Free
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}