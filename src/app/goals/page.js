'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import styles from './Goals.module.css'

export default function GoalsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [goals, setGoals] = useState([])
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'medium'
  })
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  const addGoal = () => {
    if (!newGoal.title.trim()) return
    
    const goal = {
      id: Date.now(),
      ...newGoal,
      createdAt: new Date().toISOString(),
      progress: 0,
      completed: false
    }
    
    setGoals([goal, ...goals])
    setNewGoal({
      title: '',
      description: '',
      deadline: '',
      priority: 'medium'
    })
  }

  const updateProgress = (id, progress) => {
    setGoals(goals.map(goal => 
      goal.id === id 
        ? { 
            ...goal, 
            progress: Math.max(0, Math.min(100, progress)),
            completed: progress === 100
          }
        : goal
    ))
  }

  const deleteGoal = (id) => {
    setGoals(goals.filter(goal => goal.id !== id))
  }

  const filteredGoals = goals.filter(goal => {
    if (filter === 'completed') return goal.completed
    if (filter === 'active') return !goal.completed
    return true
  })

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.sphereLoader}></div>
        <p>Loading goals...</p>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className={styles.goalsContainer}>
      <div className={styles.goalsHeader}>
        <div className={styles.headerLeft}>
          <h1>Goals</h1>
          <p>Set and track your long-term objectives</p>
        </div>
        
        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{goals.length}</div>
            <div className={styles.statLabel}>Total Goals</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              {goals.filter(g => g.completed).length}
            </div>
            <div className={styles.statLabel}>Completed</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              {Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / (goals.length || 1))}%
            </div>
            <div className={styles.statLabel}>Avg. Progress</div>
          </div>
        </div>
      </div>

      <div className={styles.goalsContent}>
        {/* Add Goal Form */}
        <div className={styles.addGoalCard}>
          <h3>Add New Goal</h3>
          <div className={styles.formGrid}>
            <input
              type="text"
              placeholder="Goal title"
              value={newGoal.title}
              onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
              className={styles.formInput}
            />
            
            <input
              type="text"
              placeholder="Description (optional)"
              value={newGoal.description}
              onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
              className={styles.formInput}
            />
            
            <input
              type="date"
              value={newGoal.deadline}
              onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
              className={styles.formInput}
            />
            
            <select
              value={newGoal.priority}
              onChange={(e) => setNewGoal({...newGoal, priority: e.target.value})}
              className={styles.formSelect}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          
          <button onClick={addGoal} className={styles.addButton}>
            + Add Goal
          </button>
        </div>

        {/* Goals List */}
        <div className={styles.goalsList}>
          <div className={styles.listHeader}>
            <h3>My Goals</h3>
            <div className={styles.filterButtons}>
              <button 
                className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`${styles.filterBtn} ${filter === 'active' ? styles.active : ''}`}
                onClick={() => setFilter('active')}
              >
                Active
              </button>
              <button 
                className={`${styles.filterBtn} ${filter === 'completed' ? styles.active : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed
              </button>
            </div>
          </div>

          {filteredGoals.length > 0 ? (
            <div className={styles.goalsGrid}>
              {filteredGoals.map(goal => (
                <div key={goal.id} className={styles.goalCard}>
                  <div className={styles.goalHeader}>
                    <h4>{goal.title}</h4>
                    <div className={styles.goalActions}>
                      <button 
                        onClick={() => updateProgress(goal.id, goal.progress + 25)}
                        className={styles.progressBtn}
                      >
                        +25%
                      </button>
                      <button 
                        onClick={() => deleteGoal(goal.id)}
                        className={styles.deleteBtn}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  
                  <p className={styles.goalDescription}>
                    {goal.description || 'No description'}
                  </p>
                  
                  <div className={styles.goalMeta}>
                    <span className={`${styles.priorityBadge} ${styles[goal.priority]}`}>
                      {goal.priority}
                    </span>
                    {goal.deadline && (
                      <span className={styles.deadline}>
                        📅 {new Date(goal.deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  
                  <div className={styles.progressSection}>
                    <div className={styles.progressInfo}>
                      <span>Progress</span>
                      <span>{goal.progress}%</span>
                    </div>
                    <div className={styles.progressBar}>
                      <div 
                        className={`${styles.progressFill} ${goal.completed ? styles.completed : ''}`}
                        style={{ width: `${goal.progress}%` }}
                      ></div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={goal.progress}
                      onChange={(e) => updateProgress(goal.id, parseInt(e.target.value))}
                      className={styles.progressSlider}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noGoals}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" 
                      stroke="var(--gray-400)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p>No goals found. Create your first goal to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}