'use client'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Input from '@/components/UI/Input'
import Button from '@/components/UI/Button'
import styles from './ResetPassword.module.css'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          token, 
          password,
          confirmPassword 
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password')
      }

      setMessage('Password reset successful! Redirecting to login...')
      setTimeout(() => {
        router.push('/auth/login')
      }, 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.sphereIcon}>
          <div className={styles.sphere}>
            <div className={styles.inner}></div>
          </div>
        </div>
        
        <h1 className={styles.title}>Reset Password</h1>
        <p className={styles.subtitle}>
          Enter your new password below.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {message && <div className={styles.success}>{message}</div>}
          {error && <div className={styles.error}>{error}</div>}

          <Button 
            type="submit" 
            variant="primary" 
            loading={loading}
            className={styles.submitButton}
          >
            Reset Password
          </Button>
        </form>

        <div className={styles.links}>
          <a href="/auth/login" className={styles.link}>
            Back to Login
          </a>
        </div>
      </div>
    </div>
  )
}