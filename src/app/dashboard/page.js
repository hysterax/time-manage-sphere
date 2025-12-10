'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { useTasks } from '@/context/TaskContext'
import TaskForm from '@/components/Task/TaskForm'
import TaskList from '@/components/Task/TaskList'
import Button from '@/components/UI/Button'
import styles from './Dashboard.module.css'

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const { tasks, loading: tasksLoading, refreshTasks } = useTasks()  // Added refreshTasks
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('tasks')
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    today: 0,
    productivity: 0
  })

  // Ensure tasks is always an array
  const safeTasks = Array.isArray(tasks) ? tasks : []

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    const total = safeTasks.length
    const completed = safeTasks.filter(t => t.completed).length
    const pending = total - completed
    const today = safeTasks.filter(t => {
      if (!t.deadline) return false
      const taskDate = new Date(t.deadline).toDateString()
      const todayDate = new Date().toDateString()
      return taskDate === todayDate
    }).length
    const productivity = total > 0 ? Math.round((completed / total) * 100) : 0

    setStats({ total, completed, pending, today, productivity })
  }, [safeTasks])

  if (authLoading || tasksLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.sphereLoader}>
          <div className={styles.sphereInner}></div>
        </div>
        <p>Loading your workspace...</p>
      </div>
    )
  }

  if (!user) return null

  // Get urgent tasks
  const urgentTasks = safeTasks.filter(t => t.priority === 'urgent' && !t.completed).slice(0, 3)
  
  // Get today's tasks
  const todayTasks = safeTasks.filter(t => {
    if (!t.deadline) return false
    const taskDate = new Date(t.deadline).toDateString()
    const todayDate = new Date().toDateString()
    return taskDate === todayDate
  })

  return (
    <div className={styles.dashboard}>
      {/* Welcome Header */}
      <header className={styles.header}>
        <div className={styles.welcomeSection}>
          <h1>Welcome back, <span className={styles.userName}>{user.name}!</span></h1>
          <p className={styles.subtitle}>
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        
        <div className={styles.quickActions}>
          <Button 
            variant="primary"
            onClick={() => setActiveTab('tasks')}
            className={styles.quickActionBtn}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5M12 12H15M12 16H15M9 12H9.01M9 16H9.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Add Task
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => router.push('/focus-timer')}
            className={styles.quickActionBtn}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Focus Timer
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => router.push('/analytics')}
            className={styles.quickActionBtn}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 19V6L21 3V16M9 19C9 20.1046 8.10457 21 7 21C5.89543 21 5 20.1046 5 19C5 17.8954 5.89543 17 7 17C8.10457 17 9 17.8954 9 19ZM21 16C21 17.1046 20.1046 18 19 18C17.8954 18 17 17.1046 17 16C17 14.8954 17.8954 14 19 14C20.1046 14 21 14.8954 21 16ZM9 6L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Analytics
          </Button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5M12 12H15M12 16H15M9 12H9.01M9 16H9.01" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className={styles.statContent}>
            <h3>Total Tasks</h3>
            <p className={styles.statNumber}>{stats.total}</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={styles.statContent}>
            <h3>Completed</h3>
            <p className={styles.statNumber}>{stats.completed}</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={styles.statContent}>
            <h3>Today's Tasks</h3>
            <p className={styles.statNumber}>{stats.today}</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(139, 92, 246, 0.1)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M22 12H18L15 21L9 3L6 12H2" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={styles.statContent}>
            <h3>Productivity</h3>
            <p className={styles.statNumber}>{stats.productivity}%</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={styles.mainContent}>
        {/* Left Column - Task Creation */}
        <div className={styles.leftColumn}>
          <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <h2>Create New Task</h2>
              <Button 
                variant="outline"
                size="small"
                onClick={() => setActiveTab(activeTab === 'tasks' ? 'quick' : 'tasks')}
              >
                {activeTab === 'tasks' ? 'Quick Add' : 'Full Form'}
              </Button>
            </div>
            <TaskForm />
          </div>

          {/* Urgent Tasks Alert */}
          {urgentTasks.length > 0 && (
            <div className={styles.urgentTasks}>
              <div className={styles.urgentHeader}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 9V12M12 15H12.01M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0377 2.66667 10.2679 4L3.33975 16C2.56995 17.3333 3.53216 19 5.07183 19Z" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <h3>Urgent Tasks ({urgentTasks.length})</h3>
              </div>
              <div className={styles.urgentList}>
                {urgentTasks.map(task => (
                  <div key={task.id} className={styles.urgentItem}>
                    <span className={styles.urgentTitle}>{task.title}</span>
                    {task.deadline && (
                      <span className={styles.urgentDeadline}>
                        Due: {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Task List */}
        <div className={styles.rightColumn}>
          <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <h2>Your Tasks</h2>
              <div className={styles.taskActions}>
                <span className={styles.taskCount}>{stats.total} tasks</span>
                <Button 
                  variant="outline"
                  size="small"
                  onClick={() => refreshTasks()}  // Use refreshTasks instead of window.location.reload()
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M23 4V10H17M1 20V14H7M3.51 9C4.01717 7.56678 4.87913 6.2854 6.01547 5.27542C7.1518 4.26543 8.52547 3.55976 10 3.22426C11.4745 2.88875 13.004 2.93434 14.455 3.35677C15.906 3.77921 17.2266 4.56471 18.291 5.63604C19.3554 6.70737 20.1318 8.03315 20.543 9.48996C20.9543 10.9468 20.9866 12.483 20.636 13.955C20.2855 15.427 19.565 16.7848 18.548 17.8898C17.531 18.9948 16.251 19.8097 14.844 20.2553C13.437 20.7008 11.954 20.7624 10.516 20.4342C9.07807 20.106 7.73814 19.3992 6.63604 18.389M1 4L7 10L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Refresh
                </Button>
              </div>
            </div>
            <TaskList />
          </div>
        </div>
      </div>
    </div>
  )
}