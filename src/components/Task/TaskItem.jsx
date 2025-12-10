'use client'
import { useTasks } from '@/context/TaskContext'
import styles from './TaskItem.module.css'

export default function TaskItem({ task }) {
  const { toggleComplete, deleteTask } = useTasks()

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#ef4444'
      case 'high': return '#f97316'
      case 'medium': return '#eab308'
      case 'low': return '#22c55e'
      default: return '#6b7280'
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'work': return '💼'
      case 'personal': return '🏠'
      case 'health': return '🏃'
      case 'learning': return '📚'
      default: return '📝'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'No deadline'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id)
    }
  }

  return (
    <div className={`${styles.taskItem} ${task.completed ? styles.completed : ''}`}>
      <div className={styles.taskHeader}>
        <div className={styles.taskInfo}>
          <span className={styles.categoryIcon}>
            {getCategoryIcon(task.category)}
          </span>
          <div className={styles.taskTitleGroup}>
            <h3 className={styles.taskTitle}>{task.title}</h3>
            <span 
              className={styles.priorityBadge}
              style={{ backgroundColor: getPriorityColor(task.priority) }}
            >
              {task.priority}
            </span>
          </div>
        </div>
        
        <div className={styles.taskActions}>
          <button 
            className={styles.completeButton}
            onClick={() => toggleComplete(task.id)}
            title={task.completed ? 'Mark as pending' : 'Mark as complete'}
          >
            {task.completed ? '✓' : '○'}
          </button>
          <button 
            className={styles.deleteButton}
            onClick={handleDelete}
            title="Delete task"
          >
            ×
          </button>
        </div>
      </div>

      <p className={styles.taskDescription}>{task.description}</p>

      <div className={styles.taskFooter}>
        <div className={styles.timeInfo}>
          <span className={styles.duration}>
            ⏱️ {task.duration} min
          </span>
          <span className={styles.deadline}>
            📅 {formatDate(task.deadline)}
          </span>
        </div>
        
        <div className={styles.progress}>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ width: task.completed ? '100%' : '0%' }}
            ></div>
          </div>
          <span className={styles.progressText}>
            {task.completed ? 'Completed' : 'Pending'}
          </span>
        </div>
      </div>
    </div>
  )
}