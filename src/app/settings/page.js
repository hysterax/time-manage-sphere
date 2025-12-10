'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import Button from '@/components/UI/Button'
import styles from './Settings.module.css'

export default function SettingsPage() {
  const { user, logout, updateProfile } = useAuth()
  const [settings, setSettings] = useState({
    name: '',
    email: '',
    profile_picture: '',
    notifications: true,
    dark_mode: false,
    auto_save: true,
    time_format: '24h',
    language: 'en',
    timezone: 'UTC',
    default_task_duration: 60,
    break_duration: 5,
    daily_goal: 8,
    email_notifications: true,
    sound_notifications: true,
    weekly_report: true,
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [passwordError, setPasswordError] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (user) {
      fetchUserSettings()
    }
  }, [user])

  const fetchUserSettings = async () => {
    try {
      const token = localStorage.getItem('token') || user?.token
      
      if (!token) {
        console.error('No token available')
        return
      }

      const response = await fetch('/api/settings', {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch settings')
      }

      const data = await response.json()
      
      if (data.settings) {
        setSettings(prev => ({
          ...prev,
          ...data.settings,
          name: data.settings.name || user?.name || '',
          email: data.settings.email || user?.email || '',
          profile_picture: data.settings.profile_picture || ''
        }))
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
      const savedSettings = localStorage.getItem(`timesphere_settings_${user?.id}`)
      if (savedSettings) {
        try {
          const parsedSettings = JSON.parse(savedSettings)
          setSettings(prev => ({
            ...prev,
            ...parsedSettings,
            name: user?.name || '',
            email: user?.email || ''
          }))
        } catch (e) {
          console.error('Error parsing localStorage settings:', e)
        }
      }
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file type
    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validImageTypes.includes(file.type)) {
      setMessage({ type: 'error', text: 'Please upload a valid image (JPEG, PNG, GIF, WebP)' })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image size should be less than 5MB' })
      return
    }

    setUploading(true)
    setMessage({ type: 'info', text: 'Uploading image...' })

    try {
      const token = localStorage.getItem('token') || user?.token
      
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Create FormData
      const formData = new FormData()
      formData.append('profile_picture', file)

      // Upload image with timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000)

      const response = await fetch('/api/upload/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        let errorText = `Upload failed with status ${response.status}`
        try {
          const errorData = await response.json()
          errorText = errorData.error || errorText
        } catch (e) {
          // Could not parse JSON error response
        }
        throw new Error(errorText)
      }

      const responseData = await response.json()
      
      if (!responseData.imageUrl) {
        throw new Error('Server did not return image URL')
      }
      
      // Update settings with new image URL
      setSettings(prev => ({
        ...prev,
        profile_picture: responseData.imageUrl
      }))

      // Also update user context
      updateProfile({ profile_picture: responseData.imageUrl })

      // Also save to localStorage
      localStorage.setItem(
        `timesphere_settings_${user.id}`,
        JSON.stringify({
          ...settings,
          profile_picture: responseData.imageUrl
        })
      )

      setMessage({ type: 'success', text: 'Profile picture updated successfully!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)

    } catch (error) {
      console.error('Image upload error:', error)
      let errorMessage = 'Failed to upload profile picture'
      if (error.name === 'AbortError') {
        errorMessage = 'Upload timed out. Please try again.'
      } else if (error.message) {
        errorMessage = error.message
      }
      setMessage({ 
        type: 'error', 
        text: errorMessage
      })
    } finally {
      setUploading(false)
    }
  }

  const saveSettings = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token') || user?.token
      
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Convert all field names to snake_case for the API
      // IMPORTANT: Do NOT include profile_picture here unless it's a valid URL
      // profile_picture should only be updated via the upload API
      const apiData = {
        name: settings.name || user?.name || '',
        email: settings.email || user?.email || '',
        notifications: Boolean(settings.notifications),
        dark_mode: Boolean(settings.dark_mode),
        auto_save: Boolean(settings.auto_save),
        time_format: settings.time_format || '24h',
        language: settings.language || 'en',
        timezone: settings.timezone || 'UTC',
        default_task_duration: parseInt(settings.default_task_duration) || 60,
        break_duration: parseInt(settings.break_duration) || 5,
        daily_goal: parseInt(settings.daily_goal) || 8,
        email_notifications: Boolean(settings.email_notifications),
        sound_notifications: Boolean(settings.sound_notifications),
        weekly_report: Boolean(settings.weekly_report),
      }

      // Only include profile_picture if it's a valid URL that doesn't look like a default
      // This prevents sending empty strings or default avatars
      if (settings.profile_picture && 
          settings.profile_picture.trim() !== '' && 
          !settings.profile_picture.includes('default-avatar') &&
          !settings.profile_picture.includes('placeholder')) {
        apiData.profile_picture = settings.profile_picture
      }

      console.log('Sending to API (profile_picture excluded for settings):', apiData)

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(apiData)
      })

      const responseData = await response.json()
      console.log('API Response:', responseData)
      
      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to save settings')
      }

      // Update user context with new profile data
      if (responseData.user) {
        updateProfile({ 
          name: responseData.user.name, 
          email: responseData.user.email,
          // Only update profile_picture if it exists in response and is different
          ...(responseData.user.profile_picture && 
              responseData.user.profile_picture !== settings.profile_picture && {
                profile_picture: responseData.user.profile_picture
              })
        })
      }

      // Update settings state with returned data
      if (responseData.settings) {
        setSettings(prev => ({
          ...prev,
          ...responseData.settings,
          name: responseData.user?.name || settings.name,
          email: responseData.user?.email || settings.email,
          // Only update profile_picture if it exists in response
          ...(responseData.user?.profile_picture && {
            profile_picture: responseData.user.profile_picture
          })
        }))
      }

      // Also save to localStorage as backup (without profile_picture to save space)
      const settingsToSave = { ...settings }
      delete settingsToSave.profile_picture // Don't save image URLs to localStorage
      
      localStorage.setItem(
        `timesphere_settings_${user.id}`, 
        JSON.stringify({
          ...settingsToSave,
          name: responseData.user?.name || settings.name,
          email: responseData.user?.email || settings.email,
          ...responseData.settings
        })
      )

      setMessage({ type: 'success', text: 'Settings saved successfully!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      console.error('Save settings error:', error)
      setMessage({ 
        type: 'error', 
        text: error.message || 'Failed to save settings. Please try again.' 
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    
    // Map camelCase input names to snake_case state names
    const fieldMap = {
      defaultTaskDuration: 'default_task_duration',
      breakDuration: 'break_duration',
      dailyGoal: 'daily_goal',
      timeFormat: 'time_format',
      emailNotifications: 'email_notifications',
      soundNotifications: 'sound_notifications',
      weeklyReport: 'weekly_report',
      autoSave: 'auto_save',
      darkMode: 'dark_mode'
    }
    
    const fieldName = fieldMap[name] || name
    
    setSettings(prev => ({
      ...prev,
      [fieldName]: type === 'checkbox' ? checked : 
                  type === 'number' ? parseInt(value) || 0 : 
                  value
    }))
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordError('')

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem('token') || user?.token
      
      const response = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      })

      const responseData = await response.json()
      
      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to change password')
      }

      setMessage({ type: 'success', text: 'Password changed successfully!' })
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleExportData = async () => {
    try {
      const token = localStorage.getItem('token') || user?.token
      
      const response = await fetch('/api/users/export-data', {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })

      if (!response.ok) throw new Error('Failed to export data')

      const data = await response.json()
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `timesphere-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setMessage({ type: 'success', text: 'Data exported successfully!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  const handleAccountDelete = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete your account? This will permanently remove all your data and cannot be undone.'
    )
    
    if (confirmDelete) {
      setLoading(true)
      try {
        const token = localStorage.getItem('token') || user?.token
        
        const response = await fetch('/api/users/account', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        })

        if (!response.ok) throw new Error('Failed to delete account')

        // Clear all user data from localStorage
        localStorage.removeItem(`timesphere_settings_${user.id}`)
        localStorage.removeItem('token')
        // Logout user
        logout()
        // Redirect to home
        window.location.href = '/'
      } catch (error) {
        setMessage({ type: 'error', text: error.message })
        setLoading(false)
      }
    }
  }

  if (!user) {
    return (
      <div className={styles.loading}>
        <p>Please login to access settings</p>
      </div>
    )
  }

  return (
    <div className={styles.settingsContainer}>
      <div className={styles.settingsHeader}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your account preferences and settings</p>
      </div>

      {message.text && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <div className={styles.settingsContent}>
        {/* Sidebar Navigation */}
        <div className={styles.settingsSidebar}>
          <nav className={styles.sidebarNav}>
            <button 
              className={`${styles.navItem} ${activeTab === 'profile' ? styles.active : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Profile
            </button>

            <button 
              className={`${styles.navItem} ${activeTab === 'security' ? styles.active : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 15V17M6 21H18C19.1046 21 20 20.1046 20 13C20 11.8954 19.1046 11 18 11H6C4.89543 11 4 11.8954 4 13V19C4 20.1046 4.89543 21 6 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Security
            </button>

            <button 
              className={`${styles.navItem} ${activeTab === 'preferences' ? styles.active : ''}`}
              onClick={() => setActiveTab('preferences')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M19.4 15C19.2665 15.3065 19.133 15.613 18.9996 15.9195C18.9495 16.0367 18.8993 16.154 18.8492 16.2712C18.654 16.7368 18.4587 17.2023 18.2635 17.6679C18.1823 17.8677 18.101 18.0675 18.0198 18.2673C17.957 18.4199 17.8941 18.5726 17.8313 18.7252C17.6345 19.1845 17.4377 19.6438 17.2409 20.1031C17.1599 20.2913 17.0788 20.4795 16.9978 20.6678C16.9445 20.7913 16.8912 20.9149 16.8379 21.0385C16.7222 21.312 16.6065 21.5855 16.4908 21.859L16.2101 22.51C16.1378 22.68 16.0655 22.85 15.9932 23.02L15.8 23.5H8.2L8.00683 23.02C7.93454 22.85 7.86225 22.68 7.78996 22.51L7.50922 21.859C7.39352 21.5855 7.27781 21.312 7.16211 21.0385C7.10884 20.9149 7.05556 20.7913 7.00229 20.6678C6.92122 20.2913 6.84015 20.2913 6.75908 20.1031C6.56228 19.6438 6.36547 19.1845 6.16867 18.7252C6.10588 18.5726 6.0431 18.4199 5.98031 18.2673C5.89902 18.0675 5.81773 17.8677 5.73644 17.6679C5.54129 17.2023 5.34614 16.7368 5.15099 16.2712C5.10086 16.154 5.05073 16.0367 5.0006 15.9195C4.86716 15.613 4.73372 15.3065 4.19997 14.0805C4.14984 13.9633 4.09971 13.846 4.04958 13.7288C3.85443 13.2632 3.65928 12.7977 3.46413 12.3321C3.38284 12.1323 3.30155 11.9325 3.22026 11.7327C3.15748 11.5801 3.09469 11.4274 3.0319 11.2748C2.8351 10.8155 2.63829 10.3562 2.44149 9.89692C2.36042 9.70867 2.27935 9.52045 2.19828 9.33218C2.14501 9.20866 2.09174 9.08515 2.03846 8.96163C1.92276 8.68813 1.80705 8.41464 1.69135 8.14114L1.41061 7.49003C1.33832 7.32001 1.26603 7.15 1.19374 6.97998L1 6.5H23L22.8068 6.97998C22.7345 7.15 22.6622 7.32001 22.5899 7.49003L22.3092 8.14114C22.1935 8.41464 22.0778 8.68813 21.9621 8.96163C21.9088 9.08515 21.8555 9.20866 21.8023 9.33218C21.7212 9.52045 21.6401 9.70867 21.559 9.89692C21.3622 10.3562 21.1654 10.8155 20.9686 11.2748C20.9058 11.4274 20.843 11.5801 20.7803 11.7327C20.699 11.9325 20.6177 12.1323 20.5364 12.3321C20.3412 12.7977 20.1461 13.2632 19.9509 13.7288C19.9008 13.846 19.8507 13.9633 19.8006 14.0805C19.6671 14.387 19.5337 14.6935 19.4003 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Preferences
            </button>

            <button 
              className={`${styles.navItem} ${activeTab === 'notifications' ? styles.active : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Notifications
            </button>

            <button 
              className={`${styles.navItem} ${activeTab === 'data' ? styles.active : ''}`}
              onClick={() => setActiveTab('data')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 16V20H20V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 2V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 10L12 14L8 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Data & Privacy
            </button>
          </nav>
        </div>

        {/* Settings Content */}
        <div className={styles.settingsMain}>
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className={styles.tabContent}>
              <h2>Profile Settings</h2>
              <div className={styles.formSection}>
                {/* Profile Picture Upload */}
                <div className={styles.profilePictureSection}>
                  <div className={styles.profilePicture}>
                    {settings.profile_picture && settings.profile_picture.trim() !== '' ? (
                      <img 
                        src={settings.profile_picture} 
                        alt="Profile" 
                        className={styles.profileImage}
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.style.display = 'none'
                        }}
                      />
                    ) : null}
                    {(!settings.profile_picture || settings.profile_picture.trim() === '') && (
                      <div className={styles.profilePlaceholder}>
                        {settings.name ? settings.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                  </div>
                  <div className={styles.profileUpload}>
                    <label className={`${styles.uploadButton} ${uploading ? styles.disabled : ''}`}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className={styles.fileInput}
                        disabled={uploading}
                      />
                      {uploading ? 'Uploading...' : 'Upload Profile Picture'}
                    </label>
                    <p className={styles.uploadHint}>
                      Recommended: Square image, max 5MB (JPG, PNG, GIF, WebP)
                    </p>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={settings.name}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={settings.email}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="Enter your email"
                  />
                </div>

                <Button 
                  onClick={saveSettings} 
                  variant="primary" 
                  loading={loading}
                  className={styles.saveButton}
                >
                  Save Profile Changes
                </Button>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className={styles.tabContent}>
              <h2>Security Settings</h2>
              
              <div className={styles.formSection}>
                <h3>Change Password</h3>
                <form onSubmit={handlePasswordSubmit} className={styles.passwordForm}>
                  <div className={styles.formGroup}>
                    <label>Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className={styles.input}
                      placeholder="Enter current password"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className={styles.input}
                      placeholder="Enter new password"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className={styles.input}
                      placeholder="Confirm new password"
                      required
                    />
                  </div>

                  {passwordError && (
                    <div className={styles.errorText}>{passwordError}</div>
                  )}

                  <Button 
                    type="submit" 
                    variant="primary" 
                    loading={loading}
                    className={styles.saveButton}
                  >
                    Change Password
                  </Button>
                </form>
              </div>

              <div className={styles.dangerZone}>
                <h3>Danger Zone</h3>
                <div className={styles.dangerActions}>
                  <Button onClick={logout} variant="outline">
                    Logout
                  </Button>
                  <Button onClick={handleAccountDelete} variant="danger">
                    Delete Account
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className={styles.tabContent}>
              <h2>Preferences</h2>
              
              <div className={styles.preferencesGrid}>
                <div className={styles.preferenceItem}>
                  <div className={styles.preferenceHeader}>
                    <span className={styles.preferenceTitle}>Time Format</span>
                    <select 
                      name="timeFormat" 
                      value={settings.time_format || '24h'}
                      onChange={handleChange}
                      className={styles.select}
                    >
                      <option value="12h">12-hour (AM/PM)</option>
                      <option value="24h">24-hour</option>
                    </select>
                  </div>
                  <p className={styles.preferenceDescription}>Choose your preferred time format</p>
                </div>

                <div className={styles.preferenceItem}>
                  <div className={styles.preferenceHeader}>
                    <span className={styles.preferenceTitle}>Default Task Duration</span>
                    <div className={styles.numberInput}>
                      <input
                        type="number"
                        name="defaultTaskDuration"
                        value={settings.default_task_duration || 60}
                        onChange={handleChange}
                        min="5"
                        max="240"
                      />
                      <span className={styles.unit}>min</span>
                    </div>
                  </div>
                  <p className={styles.preferenceDescription}>Default duration for new tasks</p>
                </div>

                <div className={styles.preferenceItem}>
                  <div className={styles.preferenceHeader}>
                    <span className={styles.preferenceTitle}>Break Duration</span>
                    <div className={styles.numberInput}>
                      <input
                        type="number"
                        name="breakDuration"
                        value={settings.break_duration || 5}
                        onChange={handleChange}
                        min="1"
                        max="30"
                      />
                      <span className={styles.unit}>min</span>
                    </div>
                  </div>
                  <p className={styles.preferenceDescription}>Duration between focus sessions</p>
                </div>

                <div className={styles.preferenceItem}>
                  <div className={styles.preferenceHeader}>
                    <span className={styles.preferenceTitle}>Daily Goal</span>
                    <div className={styles.numberInput}>
                      <input
                        type="number"
                        name="dailyGoal"
                        value={settings.daily_goal || 8}
                        onChange={handleChange}
                        min="1"
                        max="12"
                      />
                      <span className={styles.unit}>hours</span>
                    </div>
                  </div>
                  <p className={styles.preferenceDescription}>Target productive hours per day</p>
                </div>

                <div className={styles.preferenceItem}>
                  <div className={styles.preferenceHeader}>
                    <span className={styles.preferenceTitle}>Dark Mode</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="darkMode"
                        name="darkMode"
                        checked={settings.dark_mode || false}
                        onChange={handleChange}
                      />
                      <label htmlFor="darkMode" className={styles.toggleLabel}></label>
                    </div>
                  </div>
                  <p className={styles.preferenceDescription}>Enable dark mode theme</p>
                </div>

                <div className={styles.preferenceItem}>
                  <div className={styles.preferenceHeader}>
                    <span className={styles.preferenceTitle}>Auto-save Tasks</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="autoSave"
                        name="autoSave"
                        checked={settings.auto_save || true}
                        onChange={handleChange}
                      />
                      <label htmlFor="autoSave" className={styles.toggleLabel}></label>
                    </div>
                  </div>
                  <p className={styles.preferenceDescription}>Automatically save tasks as you work</p>
                </div>
              </div>

              <Button 
                onClick={saveSettings} 
                variant="primary" 
                loading={loading}
                className={styles.saveButton}
              >
                Save Preferences
              </Button>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className={styles.tabContent}>
              <h2>Notification Settings</h2>
              
              <div className={styles.notificationsList}>
                <div className={styles.notificationItem}>
                  <div className={styles.notificationHeader}>
                    <span className={styles.notificationTitle}>Push Notifications</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="notifications"
                        name="notifications"
                        checked={settings.notifications || true}
                        onChange={handleChange}
                      />
                      <label htmlFor="notifications" className={styles.toggleLabel}></label>
                    </div>
                  </div>
                  <p className={styles.notificationDescription}>Receive push notifications for task reminders</p>
                </div>

                <div className={styles.notificationItem}>
                  <div className={styles.notificationHeader}>
                    <span className={styles.notificationTitle}>Email Notifications</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="emailNotifications"
                        name="emailNotifications"
                        checked={settings.email_notifications || true}
                        onChange={handleChange}
                      />
                      <label htmlFor="emailNotifications" className={styles.toggleLabel}></label>
                    </div>
                  </div>
                  <p className={styles.notificationDescription}>Receive email updates and summaries</p>
                </div>

                <div className={styles.notificationItem}>
                  <div className={styles.notificationHeader}>
                    <span className={styles.notificationTitle}>Sound Alerts</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="soundNotifications"
                        name="soundNotifications"
                        checked={settings.sound_notifications || true}
                        onChange={handleChange}
                      />
                      <label htmlFor="soundNotifications" className={styles.toggleLabel}></label>
                    </div>
                  </div>
                  <p className={styles.notificationDescription}>Play sounds for timer completions</p>
                </div>

                <div className={styles.notificationItem}>
                  <div className={styles.notificationHeader}>
                    <span className={styles.notificationTitle}>Weekly Reports</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="weeklyReport"
                        name="weeklyReport"
                        checked={settings.weekly_report || true}
                        onChange={handleChange}
                      />
                      <label htmlFor="weeklyReport" className={styles.toggleLabel}></label>
                    </div>
                  </div>
                  <p className={styles.notificationDescription}>Send weekly productivity reports</p>
                </div>
              </div>

              <Button 
                onClick={saveSettings} 
                variant="primary" 
                loading={loading}
                className={styles.saveButton}
              >
                Save Notification Settings
              </Button>
            </div>
          )}

          {/* Data & Privacy Tab */}
          {activeTab === 'data' && (
            <div className={styles.tabContent}>
              <h2>Data & Privacy</h2>
              
              <div className={styles.dataSection}>
                <div className={styles.dataItem}>
                  <h3>Export Your Data</h3>
                  <p>Download all your tasks, settings, and analytics data in JSON format.</p>
                  <Button onClick={handleExportData} variant="outline" className={styles.dataButton}>
                    Export Data
                  </Button>
                </div>

                <div className={styles.dataItem}>
                  <h3>Clear App Data</h3>
                  <p>Remove all local data from this browser. This will not affect your account.</p>
                  <Button 
                    onClick={() => {
                      if (confirm('Clear all local app data?')) {
                        localStorage.clear()
                        window.location.reload()
                      }
                    }} 
                    variant="outline" 
                    className={styles.dataButton}
                  >
                    Clear Local Data
                  </Button>
                </div>

                <div className={styles.dataItem}>
                  <h3>Privacy Policy</h3>
                  <p>Read about how we handle your data and privacy.</p>
                  <a href="#" className={styles.privacyLink}>View Privacy Policy →</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}