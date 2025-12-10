'use client'
import { useState } from 'react'
import { useTasks } from '@/context/TaskContext'
import TaskItem from './TaskItem'
import Button from '../UI/Button'
import styles from './TaskList.module.css'

export default function TaskList() {
  const { tasks, loading, deleteTask } = useTasks()
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('deadline')

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true
    if (filter === 'completed') return task.completed
    if (filter === 'pending') return !task.completed
    return task.category === filter
  })

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'deadline') {
      if (!a.deadline && !b.deadline) return 0
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return new Date(a.deadline) - new Date(b.deadline)
    }
    if (sortBy === 'priority') {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    }
    if (sortBy === 'created') return new Date(b.created_at) - new Date(a.created_at)
    return 0
  })

  const clearCompleted = () => {
    if (tasks.length === 0) return
    
    if (confirm('Are you sure you want to clear all completed tasks?')) {
      tasks.forEach(task => {
        if (task.completed) {
          deleteTask(task.id)
        }
      })
    }
  }

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading tasks...</p>
      </div>
    )
  }

  return (
    <div className={styles.taskListContainer}>
      <div className={styles.header}>
        <h2>Your Tasks ({filteredTasks.length})</h2>
        <div className={styles.controls}>
          <div className={styles.filterGroup}>
            <span>Filter:</span>
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={styles.select}
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="health">Health</option>
              <option value="learning">Learning</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <span>Sort by:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.select}
            >
              <option value="deadline">Deadline</option>
              <option value="priority">Priority</option>
              <option value="created">Recently Added</option>
            </select>
          </div>

          <Button variant="secondary" onClick={clearCompleted}>
            Clear Completed
          </Button>
        </div>
      </div>

      <div className={styles.taskGrid}>
        {sortedTasks.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptySphere}></div>
            <h3>No tasks found</h3>
            <p>Create your first task to get started!</p>
          </div>
        ) : (
          sortedTasks.map(task => (
            <TaskItem key={task.id} task={task} />
          ))
        )}
      </div>

      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <span>Total Tasks:</span>
          <strong>{tasks.length}</strong>
        </div>
        <div className={styles.summaryItem}>
          <span>Completed:</span>
          <strong>{tasks.filter(t => t.completed).length}</strong>
        </div>
        <div className={styles.summaryItem}>
          <span>Pending:</span>
          <strong>{tasks.filter(t => !t.completed).length}</strong>
        </div>
      </div>
    </div>
  )
}