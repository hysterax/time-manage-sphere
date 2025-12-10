'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useTasks } from '@/context/TaskContext'
import styles from './Analytics.module.css'

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth()
  const { tasks } = useTasks()
  const router = useRouter()
  
  const [timeRange, setTimeRange] = useState('week') // 'week', 'month', 'year'
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    avgCompletionTime: 0,
    productivityScore: 0
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    // Calculate stats from tasks
    const completed = tasks.filter(t => t.completed).length
    const total = tasks.length
    
    // Mock productivity calculation
    const score = total > 0 
      ? Math.round((completed / total) * 100) 
      : 0
    
    setStats({
      totalTasks: total,
      completedTasks: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      productivityScore: score
    })
  }, [tasks])

  const getCategoryDistribution = () => {
    const distribution = {}
    tasks.forEach(task => {
      distribution[task.category] = (distribution[task.category] || 0) + 1
    })
    return Object.entries(distribution).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / tasks.length) * 100) || 0
    }))
  }

  const getPriorityStats = () => {
    const priorityCounts = {
      urgent: 0,
      high: 0,
      medium: 0,
      low: 0
    }
    
    tasks.forEach(task => {
      if (priorityCounts[task.priority] !== undefined) {
        priorityCounts[task.priority]++
      }
    })
    
    return priorityCounts
  }

  const getTrendData = () => {
    // Mock trend data
    return Array.from({ length: 7 }, (_, i) => ({
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      completed: Math.floor(Math.random() * 10),
      created: Math.floor(Math.random() * 8)
    }))
  }

  if (authLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.sphereLoader}></div>
        <p>Loading analytics...</p>
      </div>
    )
  }

  if (!user) return null

  const categoryData = getCategoryDistribution()
  const priorityData = getPriorityStats()
  const trendData = getTrendData()

  return (
    <div className={styles.analyticsContainer}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Analytics</h1>
          <p>Gain insights into your productivity patterns</p>
        </div>
        
        <div className={styles.timeRangeSelector}>
          <button 
            className={`${styles.rangeButton} ${timeRange === 'week' ? styles.active : ''}`}
            onClick={() => setTimeRange('week')}
          >
            Week
          </button>
          <button 
            className={`${styles.rangeButton} ${timeRange === 'month' ? styles.active : ''}`}
            onClick={() => setTimeRange('month')}
          >
            Month
          </button>
          <button 
            className={`${styles.rangeButton} ${timeRange === 'year' ? styles.active : ''}`}
            onClick={() => setTimeRange('year')}
          >
            Year
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📊</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.totalTasks}</div>
            <div className={styles.statLabel}>Total Tasks</div>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.completedTasks}</div>
            <div className={styles.statLabel}>Completed</div>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📈</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.completionRate}%</div>
            <div className={styles.statLabel}>Completion Rate</div>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>⚡</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.productivityScore}</div>
            <div className={styles.statLabel}>Productivity Score</div>
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        {/* Category Distribution */}
        <div className={styles.chartCard}>
          <h3>Task Distribution by Category</h3>
          <div className={styles.categoryChart}>
            {categoryData.map(item => (
              <div key={item.category} className={styles.categoryItem}>
                <div className={styles.categoryHeader}>
                  <span className={styles.categoryName}>{item.category}</span>
                  <span className={styles.categoryCount}>{item.count} tasks</span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
                <div className={styles.categoryPercentage}>{item.percentage}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Overview */}
        <div className={styles.chartCard}>
          <h3>Priority Overview</h3>
          <div className={styles.priorityChart}>
            {Object.entries(priorityData).map(([priority, count]) => (
              <div key={priority} className={styles.priorityItem}>
                <div className={styles.priorityInfo}>
                  <span className={`${styles.priorityDot} ${styles[priority]}`}></span>
                  <span className={styles.priorityLabel}>{priority}</span>
                  <span className={styles.priorityCount}>{count}</span>
                </div>
                <div className={styles.priorityBar}>
                  <div 
                    className={`${styles.priorityFill} ${styles[priority]}`}
                    style={{ 
                      width: `${(count / stats.totalTasks) * 100 || 0}%` 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Trends */}
        <div className={styles.chartCard}>
          <h3>Weekly Activity Trend</h3>
          <div className={styles.trendChart}>
            <div className={styles.trendBars}>
              {trendData.map(item => (
                <div key={item.day} className={styles.trendBarGroup}>
                  <div className={styles.trendBarContainer}>
                    <div 
                      className={styles.trendBarCreated}
                      style={{ height: `${item.created * 10}px` }}
                      title={`Created: ${item.created}`}
                    ></div>
                    <div 
                      className={styles.trendBarCompleted}
                      style={{ height: `${item.completed * 10}px` }}
                      title={`Completed: ${item.completed}`}
                    ></div>
                  </div>
                  <span className={styles.trendDay}>{item.day}</span>
                </div>
              ))}
            </div>
            <div className={styles.trendLegend}>
              <div className={styles.legendItem}>
                <div className={styles.legendColorCreated}></div>
                <span>Created</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.legendColorCompleted}></div>
                <span>Completed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Productivity Insights */}
        <div className={styles.insightsCard}>
          <h3>Productivity Insights</h3>
          <div className={styles.insightsList}>
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>🎯</div>
              <div className={styles.insightContent}>
                <h4>Focus Areas</h4>
                <p>Most tasks are in <strong>{categoryData[0]?.category || 'General'}</strong> category</p>
              </div>
            </div>
            
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>⏱️</div>
              <div className={styles.insightContent}>
                <h4>Peak Productivity</h4>
                <p>You're most productive on <strong>Wednesdays</strong></p>
              </div>
            </div>
            
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>📅</div>
              <div className={styles.insightContent}>
                <h4>Completion Rate</h4>
                <p>You complete <strong>{stats.completionRate}%</strong> of assigned tasks</p>
              </div>
            </div>
            
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>🎖️</div>
              <div className={styles.insightContent}>
                <h4>Priority Management</h4>
                <p><strong>{priorityData.urgent + priorityData.high}</strong> high priority tasks pending</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}