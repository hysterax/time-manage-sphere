'use client'
import { useState } from 'react'
import Link from 'next/link'
import Input from '@/components/UI/Input'
import Button from '@/components/UI/Button'
import styles from './ForgotPassword.module.css'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send reset email')
      }

      setMessage('Password reset instructions have been sent to your email.')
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
        
        <h1 className={styles.title}>Forgot Password</h1>
        <p className={styles.subtitle}>
          Enter your email address and we'll send you instructions to reset your password.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            Send Reset Instructions
          </Button>
        </form>

        <div className={styles.links}>
          <Link href="/auth/login" className={styles.link}>
            Back to Login
          </Link>
          <Link href="/auth/register" className={styles.link}>
            Create New Account
          </Link>
        </div>
      </div>
    </div>
  )
}