'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useTasks } from '@/context/TaskContext'
import styles from './TimeTracker.module.css'

export default function TimeTrackerPage() {
  const { user, loading: authLoading } = useAuth()
  const { tasks } = useTasks()
  const router = useRouter()
  
  const [activeTimer, setActiveTimer] = useState(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [trackingSessions, setTrackingSessions] = useState([])
  const [selectedTask, setSelectedTask] = useState('')
  const [description, setDescription] = useState('')
  const [customTaskName, setCustomTaskName] = useState('')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    let interval
    if (activeTimer) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [activeTimer])

  // Helper function to find task by ID with multiple comparison methods
  const findTaskById = (id) => {
    if (!id || !tasks.length) return null
    
    // Try multiple comparison methods
    return tasks.find(t => 
      t.id === id || 
      t.id == id || 
      String(t.id) === String(id)
    )
  }

  const startTracking = () => {
    if (!selectedTask) {
      alert('Please select a task first')
      return
    }
    
    let taskTitle = ''
    
    if (selectedTask === 'custom') {
      if (!customTaskName.trim()) {
        alert('Please enter a custom task name')
        return
      }
      taskTitle = customTaskName
    } else {
      const foundTask = findTaskById(selectedTask)
      
      if (!foundTask) {
        // If still not found, check if tasks are empty
        if (tasks.length === 0) {
          alert('No tasks available. Please create a task first.')
        } else {
          alert(`Selected task not found. Please select a task from the list.`)
        }
        return
      }
      
      taskTitle = foundTask.title
    }
    
    setActiveTimer({
      taskId: selectedTask,
      startTime: new Date(),
      task: taskTitle,
      description
    })
  }

  const stopTracking = () => {
    if (!activeTimer) return
    
    const session = {
      id: Date.now(),
      ...activeTimer,
      endTime: new Date(),
      duration: elapsedTime,
      description
    }
    
    setTrackingSessions([session, ...trackingSessions])
    setActiveTimer(null)
    setElapsedTime(0)
    setSelectedTask('')
    setCustomTaskName('')
    setDescription('')
  }

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const calculateTotalTime = () => {
    const activeTime = activeTimer ? elapsedTime : 0
    const sessionsTime = trackingSessions.reduce((sum, session) => sum + session.duration, 0)
    return activeTime + sessionsTime
  }

  const getWeeklyStats = () => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    
    const weeklySessions = trackingSessions.filter(session => 
      new Date(session.startTime) > oneWeekAgo
    )
    
    return weeklySessions.reduce((stats, session) => {
      const day = new Date(session.startTime).toLocaleDateString('en-US', { weekday: 'short' })
      stats[day] = (stats[day] || 0) + session.duration
      return stats
    }, {})
  }

  if (authLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.sphereLoader}></div>
        <p>Loading time tracker...</p>
      </div>
    )
  }

  if (!user) return null

  // Check if tasks are loading or empty
  const isLoadingTasks = tasks === undefined || tasks === null
  const hasTasks = tasks && tasks.length > 0

  return (
    <div className={styles.timeTrackerContainer}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Time Tracker</h1>
          <p>Track how you spend your time on tasks</p>
        </div>
        
        <div className={styles.timeStats}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{formatTime(calculateTotalTime())}</div>
            <div className={styles.statLabel}>Total Tracked</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{trackingSessions.length}</div>
            <div className={styles.statLabel}>Sessions</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              {trackingSessions.length > 0 
                ? Math.round(calculateTotalTime() / trackingSessions.length / 60)
                : 0
              } min
            </div>
            <div className={styles.statLabel}>Avg. Session</div>
          </div>
        </div>
      </div>

      <div className={styles.trackerContent}>
        {/* Active Timer */}
        <div className={styles.activeTimerSection}>
          <div className={styles.timerCard}>
            <h3>{activeTimer ? 'Tracking in Progress' : 'Start Time Tracking'}</h3>
            
            <div className={styles.timerDisplay}>
              <div className={styles.timeCircle}>
                <span className={styles.timeDigits}>{formatTime(elapsedTime)}</span>
              </div>
            </div>

            <div className={styles.taskSelection}>
              {isLoadingTasks ? (
                <div className={styles.loadingTasks}>
                  <p>Loading tasks...</p>
                </div>
              ) : (
                <>
                  <select
                    value={selectedTask}
                    onChange={(e) => {
                      setSelectedTask(e.target.value)
                      if (e.target.value !== 'custom') {
                        setCustomTaskName('')
                      }
                    }}
                    className={styles.taskSelect}
                    disabled={!!activeTimer || !hasTasks}
                  >
                    <option value="">{hasTasks ? 'Select a task...' : 'No tasks available'}</option>
                    {hasTasks && tasks.map(task => (
                      <option key={task.id} value={task.id}>
                        {task.title} - {task.category}
                      </option>
                    ))}
                    <option value="custom">Custom Task</option>
                  </select>
                  
                  {!hasTasks && (
                    <p className={styles.noTasksWarning}>
                      No tasks found. Create tasks first or use "Custom Task".
                    </p>
                  )}
                </>
              )}
              
              {selectedTask === 'custom' && (
                <input
                  type="text"
                  placeholder="Enter custom task name"
                  value={customTaskName}
                  onChange={(e) => setCustomTaskName(e.target.value)}
                  className={styles.customInput}
                  disabled={!!activeTimer}
                />
              )}
              
              <textarea
                placeholder="Add notes about this session (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={styles.notesInput}
                disabled={!!activeTimer}
                rows={3}
              />
            </div>

            <div className={styles.timerControls}>
              {!activeTimer ? (
                <button 
                  onClick={startTracking} 
                  className={styles.startBtn}
                  disabled={!selectedTask || (selectedTask === 'custom' && !customTaskName.trim())}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <path d="M10 8L16 12L10 16V8Z" fill="currentColor"/>
                  </svg>
                  Start Tracking
                </button>
              ) : (
                <button onClick={stopTracking} className={styles.stopBtn}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <rect x="8" y="8" width="8" height="8" fill="currentColor"/>
                  </svg>
                  Stop Tracking
                </button>
              )}
              
              {activeTimer && (
                <div className={styles.currentTaskInfo}>
                  <span className={styles.taskName}>Tracking: {activeTimer.task}</span>
                  <span className={styles.startTime}>
                    Started at {activeTimer.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Weekly Stats Chart */}
          <div className={styles.weeklyStats}>
            <h4>This Week's Activity</h4>
            <div className={styles.chart}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                const time = getWeeklyStats()[day] || 0
                const hours = time / 3600
                const maxHours = 8 // Assuming 8h max per day
                const height = Math.min((hours / maxHours) * 100, 100)
                
                return (
                  <div key={day} className={styles.chartBar}>
                    <div 
                      className={styles.barFill}
                      style={{ height: `${height}%` }}
                    ></div>
                    <span className={styles.barLabel}>{day}</span>
                    <span className={styles.barValue}>
                      {hours > 0 ? hours.toFixed(1) + 'h' : '-'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Sessions History */}
        <div className={styles.sessionsHistory}>
          <div className={styles.historyHeader}>
            <h3>Tracking History</h3>
            <span className={styles.totalSessions}>
              {trackingSessions.length} sessions
            </span>
          </div>
          
          {trackingSessions.length > 0 ? (
            <div className={styles.sessionsList}>
              {trackingSessions.map(session => (
                <div key={session.id} className={styles.sessionCard}>
                  <div className={styles.sessionMain}>
                    <h4>{session.task}</h4>
                    <p className={styles.sessionDescription}>
                      {session.description || 'No notes'}
                    </p>
                    <div className={styles.sessionMeta}>
                      <span className={styles.sessionDuration}>
                        ⏱️ {formatTime(session.duration)}
                      </span>
                      <span className={styles.sessionTime}>
                        {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                        {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  <div className={styles.sessionDate}>
                    {new Date(session.startTime).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noSessions}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" 
                      stroke="var(--gray-400)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <p>No time tracking sessions yet. Start your first session!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}