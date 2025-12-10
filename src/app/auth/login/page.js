'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AuthForm from '@/components/Auth/AuthForm'
import Button from '@/components/UI/Button'
import { useAuth } from '@/context/AuthContext'
import styles from './Login.module.css'

export default function LoginPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const router = useRouter()
  const { login } = useAuth()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleLogin = async (formData) => {
    setLoading(true)
    setError('')
    
    try {
      const { email, password } = formData
      const result = await login(email, password)
      
      if (result.success) {
        router.push('/dashboard')
      } else {
        setError(result.error || 'Login failed')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google'
  }

  if (!isMounted) return null

  return (
    <div className={styles.loginContainer}>
      {/* Left Side - Branding/Hero */}
      <div className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.textLogo}>
            <span className={styles.timeText}>TIME</span>
            <span className={styles.manageText}>MANAGE</span>
            <span className={styles.sphereText}>SPHERE</span>
          </div>
          
          <h1 className={styles.heroTitle}>
            Master Your Time,<br />
            <span className={styles.highlight}>Amplify Your Productivity</span>
          </h1>
          
          <div className={styles.features}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>⏰</div>
              <div className={styles.featureText}>
                <h3>Smart Time Tracking</h3>
                <p>Track every minute with precision and gain insights</p>
              </div>
            </div>
            
            <div className={styles.feature}>
              <div className={styles.featureIcon}>🎯</div>
              <div className={styles.featureText}>
                <h3>Goal Achievement</h3>
                <p>Set and achieve your productivity goals</p>
              </div>
            </div>
            
            <div className={styles.feature}>
              <div className={styles.featureIcon}>📊</div>
              <div className={styles.featureText}>
                <h3>Detailed Analytics</h3>
                <p>Understand your patterns with visual reports</p>
              </div>
            </div>
          </div>
          
          <div className={styles.testimonial}>
            <div className={styles.testimonialQuote}>
              "Time Manage Sphere transformed how I work. I'm 40% more productive!"
            </div>
            <div className={styles.testimonialAuthor}>
              <div className={styles.authorAvatar}>JS</div>
              <div className={styles.authorInfo}>
                <div className={styles.authorName}>John Smith</div>
                <div className={styles.authorRole}>Product Manager</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className={styles.formSection}>
        <div className={styles.formContent}>
          {/* Floating Logo */}
          <div className={styles.floatingLogo}>
            <div className={styles.logoSphere}>
              <div className={styles.sphereInner}></div>
            </div>
          </div>

          <div className={styles.authCard}>
            <div className={styles.authHeader}>
              <h2 className={styles.welcomeTitle}>Welcome Back</h2>
              <p className={styles.welcomeSubtitle}>Sign in to your account</p>
            </div>

            <AuthForm 
              type="login"
              onSubmit={handleLogin}
              error={error}
              loading={loading}
            />

            <div className={styles.dividerContainer}>
              <div className={styles.dividerLine}></div>
              <span className={styles.dividerText}>or</span>
              <div className={styles.dividerLine}></div>
            </div>

            <Button
              variant="outline"
              onClick={handleGoogleLogin}
              fullWidth
              className={styles.googleButton}
            >
              <svg className={styles.googleIcon} viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </Button>
            
            {/* NO DUPLICATE LINKS HERE - AuthForm already has them */}
          </div>
        </div>
      </div>
    </div>
  )
}