'use client'
import { useState } from 'react'
import { useTasks } from '@/context/TaskContext'
import Button from '../UI/Button'
import styles from './TaskForm.module.css'

export default function TaskForm() {
  const { addTask } = useTasks()
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'work',
    duration: 60,
    deadline: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setTaskData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    
    try {
      // Validate required fields
      if (!taskData.title.trim()) {
        throw new Error('Task title is required')
      }

      console.log('Submitting task:', taskData)
      
      // Add task through context
      const result = await addTask(taskData)
      console.log('Task creation result:', result)
      
      // Reset form
      setTaskData({
        title: '',
        description: '',
        priority: 'medium',
        category: 'work',
        duration: 60,
        deadline: ''
      })
      
      setSuccess('Task created successfully!')
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('')
      }, 3000)
      
    } catch (err) {
      console.error('Task creation error:', err)
      setError(err.message || 'Failed to create task. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.taskFormContainer}>
      <h2 className={styles.title}>Create New Task</h2>
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <input
            type="text"
            name="title"
            placeholder="Task title *"
            value={taskData.title}
            onChange={handleChange}
            required
            className={styles.input}
          />
        </div>
        
        <div className={styles.formGroup}>
          <textarea
            name="description"
            placeholder="Task description"
            value={taskData.description}
            onChange={handleChange}
            className={styles.textarea}
            rows="3"
          />
        </div>

        <div className={styles.grid}>
          <div className={styles.formGroup}>
            <label>Priority</label>
            <select 
              name="priority" 
              value={taskData.priority}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Category</label>
            <select 
              name="category" 
              value={taskData.category}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="health">Health</option>
              <option value="learning">Learning</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Duration (min)</label>
            <input
              type="number"
              name="duration"
              min="5"
              max="480"
              value={taskData.duration}
              onChange={handleChange}
              className={styles.inputNumber}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Deadline</label>
            <input
              type="datetime-local"
              name="deadline"
              value={taskData.deadline}
              onChange={handleChange}
              className={styles.inputDate}
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className={styles.errorMessage}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 9V12M12 15H12.01M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0377 2.66667 10.2679 4L3.33975 16C2.56995 17.3333 3.53216 19 5.07183 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>{error}</div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className={styles.successMessage}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>{success}</div>
          </div>
        )}

        <Button 
          type="submit" 
          variant="primary" 
          loading={loading}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Task'}
        </Button>
      </form>
    </div>
  )
}