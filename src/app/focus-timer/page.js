'use client'
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import styles from './FocusTimer.module.css'

export default function FocusTimerPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [timeLeft, setTimeLeft] = useState(25 * 60) // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false)
  const [mode, setMode] = useState('focus') // 'focus', 'shortBreak', 'longBreak'
  const [cycles, setCycles] = useState(0)
  const [task, setTask] = useState('')
  const [sessions, setSessions] = useState([])
  const timerRef = useRef(null)
  const audioRef = useRef(null)

  const modes = {
    focus: { label: 'Focus', duration: 25 * 60, color: 'var(--primary-main)' },
    shortBreak: { label: 'Short Break', duration: 5 * 60, color: 'var(--success)' },
    longBreak: { label: 'Long Break', duration: 15 * 60, color: 'var(--secondary-main)' }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            completeSession()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else if (!isActive && timerRef.current) {
      clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isActive, timeLeft])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startTimer = () => {
    setIsActive(true)
  }

  const pauseTimer = () => {
    setIsActive(false)
  }

  const resetTimer = () => {
    setIsActive(false)
    setTimeLeft(modes[mode].duration)
  }

  const switchMode = (newMode) => {
    setIsActive(false)
    setMode(newMode)
    setTimeLeft(modes[newMode].duration)
  }

  const completeSession = () => {
    setIsActive(false)
    
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log('Audio error:', e))
    }

    // Save session
    const newSession = {
      id: Date.now(),
      mode,
      task,
      duration: modes[mode].duration,
      completedAt: new Date().toISOString(),
      cycles
    }
    
    setSessions(prev => [newSession, ...prev.slice(0, 9)]) // Keep last 10 sessions

    // Update cycles and switch mode
    if (mode === 'focus') {
      const newCycles = cycles + 1
      setCycles(newCycles)
      
      if (newCycles % 4 === 0) {
        switchMode('longBreak')
      } else {
        switchMode('shortBreak')
      }
    } else {
      switchMode('focus')
    }

    // Show notification
    if (Notification.permission === 'granted') {
      new Notification(`Time's up!`, {
        body: `${modes[mode].label} session completed${task ? ` - ${task}` : ''}`,
        icon: '/favicon.ico'
      })
    }
  }

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const progressPercentage = ((modes[mode].duration - timeLeft) / modes[mode].duration) * 100

  if (loading) return <div className={styles.loading}>Loading...</div>
  if (!user) return null

  return (
    <div className={styles.timerContainer}>
      {/* Notification Setup */}
      <button onClick={requestNotificationPermission} className={styles.notificationBtn}>
        🔔 Enable Notifications
      </button>

      {/* Audio for alarm */}
      <audio ref={audioRef} src="https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3" preload="auto" />

      <div className={styles.timerContent}>
        {/* Timer Display */}
        <div className={styles.timerDisplay}>
          <div className={styles.progressRing}>
            <svg className={styles.progressSvg} width="300" height="300" viewBox="0 0 300 300">
              {/* Background circle */}
              <circle
                cx="150"
                cy="150"
                r="130"
                stroke="var(--gray-200)"
                strokeWidth="10"
                fill="none"
              />
              {/* Progress circle */}
              <circle
                cx="150"
                cy="150"
                r="130"
                stroke={modes[mode].color}
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 130}
                strokeDashoffset={2 * Math.PI * 130 * (1 - progressPercentage / 100)}
                transform="rotate(-90 150 150)"
              />
            </svg>
            
            <div className={styles.timeText}>
              <h1 className={styles.time}>{formatTime(timeLeft)}</h1>
              <p className={styles.modeLabel} style={{ color: modes[mode].color }}>
                {modes[mode].label} Session
              </p>
              <p className={styles.cycles}>Completed Cycles: {cycles}</p>
            </div>
          </div>

          {/* Mode Selection */}
          <div className={styles.modeSelector}>
            <button
              className={`${styles.modeButton} ${mode === 'focus' ? styles.active : ''}`}
              onClick={() => switchMode('focus')}
              style={{ '--mode-color': modes.focus.color }}
            >
              Focus (25:00)
            </button>
            <button
              className={`${styles.modeButton} ${mode === 'shortBreak' ? styles.active : ''}`}
              onClick={() => switchMode('shortBreak')}
              style={{ '--mode-color': modes.shortBreak.color }}
            >
              Short Break (5:00)
            </button>
            <button
              className={`${styles.modeButton} ${mode === 'longBreak' ? styles.active : ''}`}
              onClick={() => switchMode('longBreak')}
              style={{ '--mode-color': modes.longBreak.color }}
            >
              Long Break (15:00)
            </button>
          </div>

          {/* Timer Controls */}
          <div className={styles.timerControls}>
            {!isActive ? (
              <button onClick={startTimer} className={styles.startButton}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M5 3L19 12L5 21V3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Start Timer
              </button>
            ) : (
              <button onClick={pauseTimer} className={styles.pauseButton}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="6" y="4" width="4" height="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="14" y="4" width="4" height="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Pause
              </button>
            )}
            
            <button onClick={resetTimer} className={styles.resetButton}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M23 4V10H17M1 20V14H7M3.51 9C4.01717 7.56678 4.87913 6.2854 6.01547 5.27542C7.1518 4.26543 8.52547 3.55976 10 3.22426C11.4745 2.88875 13.004 2.93434 14.455 3.35677C15.906 3.77921 17.2266 4.56471 18.291 5.63604C19.3554 6.70737 20.1318 8.03315 20.543 9.48996C20.9543 10.9468 20.9866 12.483 20.636 13.955C20.2855 15.427 19.565 16.7848 18.548 17.8898C17.531 18.9948 16.251 19.8097 14.844 20.2553C13.437 20.7008 11.954 20.7624 10.516 20.4342C9.07807 20.106 7.73814 19.3992 6.63604 18.389M1 4L7 10L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Reset
            </button>
          </div>
        </div>

        {/* Task Input */}
        <div className={styles.taskSection}>
          <h3>What are you working on?</h3>
          <div className={styles.taskInputGroup}>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Enter your current task..."
              className={styles.taskInput}
            />
            <button 
              className={styles.addTaskBtn}
              onClick={() => {
                if (task.trim()) {
                  alert(`Tracking: "${task}"`)
                }
              }}
            >
              Track Task
            </button>
          </div>
          
          {task && (
            <div className={styles.currentTask}>
              <span className={styles.taskLabel}>Currently tracking:</span>
              <span className={styles.taskText}>{task}</span>
            </div>
          )}

          {/* Tips */}
          <div className={styles.tips}>
            <h4>💡 Focus Tips</h4>
            <ul>
              <li>Silence your phone and close unnecessary tabs</li>
              <li>Use noise-cancelling headphones if available</li>
              <li>Take proper breaks to maintain focus</li>
              <li>One task per focus session for better results</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className={styles.sessionsSection}>
        <h3>Recent Sessions</h3>
        {sessions.length > 0 ? (
          <div className={styles.sessionsList}>
            {sessions.map(session => (
              <div key={session.id} className={styles.sessionItem}>
                <div 
                  className={styles.sessionMode}
                  style={{ 
                    background: modes[session.mode].color,
                    color: 'white'
                  }}
                >
                  {modes[session.mode].label.charAt(0)}
                </div>
                <div className={styles.sessionInfo}>
                  <div className={styles.sessionHeader}>
                    <span className={styles.sessionTask}>
                      {session.task || 'No task specified'}
                    </span>
                    <span className={styles.sessionTime}>
                      {new Date(session.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className={styles.sessionMeta}>
                    <span className={styles.sessionDuration}>
                      {Math.floor(session.duration / 60)} min
                    </span>
                    <span className={styles.sessionCycle}>
                      Cycle {session.cycles + 1}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.noSessions}>
            <p>Complete your first focus session to see history here</p>
          </div>
        )}
      </div>
    </div>
  )
}