'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useTasks } from '@/context/TaskContext'
import styles from './Calendar.module.css'

export default function CalendarPage() {
  const { user, loading: authLoading } = useAuth()
  const { tasks, loading: tasksLoading } = useTasks()
  const router = useRouter()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [view, setView] = useState('month') // 'month' or 'week'

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  // Get tasks for selected date
  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      if (!task.deadline) return false
      const taskDate = new Date(task.deadline)
      return taskDate.toDateString() === date.toDateString()
    })
  }

  const selectedDateTasks = getTasksForDate(selectedDate)

  // Navigation functions
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today)
  }

  // Generate month days
  const getMonthDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    
    const startDay = firstDay.getDay() // 0 = Sunday, 1 = Monday, etc.
    
    const days = []
    
    // Add empty cells for days before the first day of month
    for (let i = 0; i < startDay; i++) {
      days.push(null)
    }
    
    // Add days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      days.push(date)
    }
    
    return days
  }

  const monthDays = getMonthDays()
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December']
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  if (authLoading || tasksLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.sphereLoader}></div>
        <p>Loading calendar...</p>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className={styles.calendarContainer}>
      {/* Calendar Header */}
      <div className={styles.calendarHeader}>
        <div className={styles.headerLeft}>
          <h1>Calendar</h1>
          <p>Visualize your schedule and deadlines</p>
        </div>
        
        <div className={styles.headerRight}>
          <div className={styles.viewToggle}>
            <button 
              className={`${styles.viewButton} ${view === 'month' ? styles.active : ''}`}
              onClick={() => setView('month')}
            >
              Month
            </button>
            <button 
              className={`${styles.viewButton} ${view === 'week' ? styles.active : ''}`}
              onClick={() => setView('week')}
            >
              Week
            </button>
          </div>
          
          <div className={styles.calendarNav}>
            <button onClick={prevMonth} className={styles.navButton}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            
            <h2 className={styles.currentMonth}>
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            
            <button onClick={nextMonth} className={styles.navButton}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          
          <button onClick={goToToday} className={styles.todayButton}>
            Today
          </button>
        </div>
      </div>

      <div className={styles.calendarContent}>
        {/* Calendar Grid */}
        <div className={styles.calendarGrid}>
          {/* Day headers */}
          <div className={styles.dayHeaders}>
            {dayNames.map(day => (
              <div key={day} className={styles.dayHeader}>
                {day}
              </div>
            ))}
          </div>

          {/* Month days */}
          <div className={styles.monthDays}>
            {monthDays.map((date, index) => (
              <div 
                key={index}
                className={`${styles.dayCell} ${date ? '' : styles.empty} 
                           ${date && date.toDateString() === selectedDate.toDateString() ? styles.selected : ''}
                           ${date && date.toDateString() === new Date().toDateString() ? styles.today : ''}`}
                onClick={() => date && setSelectedDate(date)}
              >
                {date && (
                  <>
                    <div className={styles.dayNumber}>
                      {date.getDate()}
                      {date.getDate() === 1 && (
                        <span className={styles.monthLabel}>
                          {monthNames[date.getMonth()].slice(0, 3)}
                        </span>
                      )}
                    </div>
                    
                    {/* Task indicators */}
                    {date && getTasksForDate(date).length > 0 && (
                      <div className={styles.taskIndicators}>
                        {getTasksForDate(date).slice(0, 3).map((task, i) => (
                          <div 
                            key={i}
                            className={`${styles.taskIndicator} ${
                              task.priority === 'urgent' ? styles.urgent :
                              task.priority === 'high' ? styles.high :
                              task.priority === 'medium' ? styles.medium :
                              styles.low
                            } ${task.completed ? styles.completed : ''}`}
                            title={task.title}
                          />
                        ))}
                        {getTasksForDate(date).length > 3 && (
                          <span className={styles.moreTasks}>+{getTasksForDate(date).length - 3}</span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Date Tasks */}
        <div className={styles.sidePanel}>
          <div className={styles.selectedDateHeader}>
            <h3>{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h3>
            <p>{selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'}</p>
          </div>
          
          <div className={styles.taskList}>
            {selectedDateTasks.length > 0 ? (
              selectedDateTasks.map(task => (
                <div key={task.id} className={styles.taskItem}>
                  <div className={styles.taskPriority} data-priority={task.priority}></div>
                  <div className={styles.taskContent}>
                    <h4>{task.title}</h4>
                    <p>{task.description || 'No description'}</p>
                    <div className={styles.taskMeta}>
                      <span className={styles.taskCategory}>{task.category}</span>
                      <span className={styles.taskDuration}>⏱️ {task.duration} min</span>
                      <span className={`${styles.taskStatus} ${task.completed ? styles.completed : styles.pending}`}>
                        {task.completed ? '✓ Completed' : '⏳ Pending'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className={styles.noTasks}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className={styles.emptyIcon}>
                  <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5M12 12H15M12 16H15M9 12H9.01M9 16H9.01" stroke="var(--gray-400)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <p>No tasks scheduled for this day</p>
                <button 
                  className={styles.addTaskButton}
                  onClick={() => window.location.href = '/dashboard'}
                >
                  + Add Task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}