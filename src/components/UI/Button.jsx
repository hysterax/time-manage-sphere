'use client'
import styles from './Button.module.css'

export default function Button({ 
  children, 
  onClick, 
  type = 'button', 
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
  fullWidth = false,
  size = 'medium' // 'small', 'medium', 'large'
}) {
  const buttonClass = `${styles.button} ${styles[variant]} ${styles[size]} ${fullWidth ? styles.fullWidth : ''} ${className}`
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={buttonClass}
    >
      {loading ? (
        <div className={styles.spinner}></div>
      ) : (
        children
      )}
    </button>
  )
}