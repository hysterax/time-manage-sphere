'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AuthForm from '@/components/Auth/AuthForm'
import Button from '@/components/UI/Button'
import styles from './Register.module.css'

export default function RegisterPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleRegister = async (formData) => {
    setLoading(true)
    setError('')
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }
    
    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }
    
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: formData.name,
          email: formData.email,
          password: formData.password,
          type: 'register' 
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }
      
      // Store token and redirect
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      router.push('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google'
  }

  if (!isMounted) return null

  return (
    <div className={styles.registerContainer}>
      {/* Left Side - Branding/Hero */}
      <div className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.textLogo}>
            <span className={styles.timeText}>TIME</span>
            <span className={styles.manageText}>MANAGE</span>
            <span className={styles.sphereText}>SPHERE</span>
          </div>
          
          <h1 className={styles.heroTitle}>
            Join Thousands of<br />
            <span className={styles.highlight}>Productive Professionals</span>
          </h1>
          
          <div className={styles.stats}>
            <div className={styles.stat}>
              <div className={styles.statNumber}>50K+</div>
              <div className={styles.statLabel}>Active Users</div>
            </div>
            
            <div className={styles.stat}>
              <div className={styles.statNumber}>2.5M+</div>
              <div className={styles.statLabel}>Hours Tracked</div>
            </div>
            
            <div className={styles.stat}>
              <div className={styles.statNumber}>98%</div>
              <div className={styles.statLabel}>Satisfaction Rate</div>
            </div>
          </div>
          
          <div className={styles.benefits}>
            <h3 className={styles.benefitsTitle}>Why Join Time Manage Sphere?</h3>
            
            <div className={styles.benefit}>
              <div className={styles.benefitIcon}>🚀</div>
              <div className={styles.benefitText}>
                <h4>Boost Productivity</h4>
                <p>Average users report 40% increase in productivity</p>
              </div>
            </div>
            
            <div className={styles.benefit}>
              <div className={styles.benefitIcon}>🎯</div>
              <div className={styles.benefitText}>
                <h4>Achieve Goals Faster</h4>
                <p>Set and track progress towards your objectives</p>
              </div>
            </div>
            
            <div className={styles.benefit}>
              <div className={styles.benefitIcon}>🔄</div>
              <div className={styles.benefitText}>
                <h4>Work-Life Balance</h4>
                <p>Balance work and personal life effectively</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Register Form */}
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
              <h2 className={styles.welcomeTitle}>Create Account</h2>
              <p className={styles.welcomeSubtitle}>Join our community today</p>
            </div>

            <AuthForm 
              type="register"
              onSubmit={handleRegister}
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
              Sign up with Google
            </Button>

            <div className={styles.authFooter}>
              <div className={styles.terms}>
                By creating an account, you agree to our{' '}
                <a href="/terms" className={styles.termsLink}>Terms</a> and{' '}
                <a href="/privacy" className={styles.termsLink}>Privacy Policy</a>
              </div>
              
              <div className={styles.loginPrompt}>
                Already have an account?{' '}
                <a href="/auth/login" className={styles.loginLink}>
                  Sign in here
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}