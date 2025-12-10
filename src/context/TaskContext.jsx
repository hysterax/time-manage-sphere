'use client'
import { createContext, useState, useContext, useEffect } from 'react'
import { useAuth } from './AuthContext'

const TaskContext = createContext({})

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([])  // Initialize as empty array
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      loadTasks()
    } else {
      setTasks([])
      setLoading(false)
    }
  }, [user])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) {
        console.log('No token found')
        setTasks([])
        return
      }

      console.log('Loading tasks...')
      const response = await fetch('/api/task', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('Response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Tasks data received:', data)
        // Make sure we set an array, even if empty
        setTasks(data.tasks || [])
      } else {
        const errorData = await response.json()
        console.error('Failed to load tasks:', errorData)
        setTasks([])  // Set empty array on error
      }
    } catch (error) {
      console.error('Error loading tasks:', error)
      setTasks([])  // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const addTask = async (taskData) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Not authenticated. Please log in again.')
      }

      console.log('Adding task:', taskData)
      
      const response = await fetch('/api/task', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(taskData)
      })

      console.log('Add task response status:', response.status)
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Server error response:', errorData)
        throw new Error(errorData.error || `Failed to create task (${response.status})`)
      }

      const data = await response.json()
      console.log('Task added successfully:', data)
      
      // Add the new task to the beginning of the array
      setTasks(prev => [data.task, ...prev])
      return data.task
      
    } catch (error) {
      console.error('Error adding task:', error)
      throw error
    }
  }

  // ADD THIS MISSING FUNCTION
  const updateTask = async (id, updates) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Not authenticated')
      }

      console.log('Updating task:', id, updates)

      const response = await fetch(`/api/task/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      })

      console.log('Update task response status:', response.status)
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Server error response:', errorData)
        throw new Error(errorData.error || `Failed to update task (${response.status})`)
      }

      const data = await response.json()
      console.log('Task updated successfully:', data)
      
      // Update the task in the local state
      setTasks(prev => prev.map(task => 
        task.id === id ? { ...task, ...updates } : task
      ))
      return data.task
      
    } catch (error) {
      console.error('Error updating task:', error)
      throw error
    }
  }

  const deleteTask = async (id) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Not authenticated')
      }

      console.log('Deleting task:', id)

      const response = await fetch(`/api/task/${id}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('Delete task response status:', response.status)
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Server error response:', errorData)
        throw new Error(errorData.error || `Failed to delete task (${response.status})`)
      }

      // Remove the task from the local state
      setTasks(prev => prev.filter(task => task.id !== id))
      
    } catch (error) {
      console.error('Error deleting task:', error)
      throw error
    }
  }

  const toggleComplete = async (id) => {
    const task = tasks.find(t => t.id === id)
    if (!task) {
      console.error('Task not found for toggle:', id)
      return
    }

    try {
      const completed = !task.completed
      await updateTask(id, { completed })
    } catch (error) {
      console.error('Error toggling task completion:', error)
      throw error
    }
  }

  const getTasksByCategory = (category) => {
    return Array.isArray(tasks) ? tasks.filter(task => task.category === category) : []
  }

  const getTasksByPriority = (priority) => {
    return Array.isArray(tasks) ? tasks.filter(task => task.priority === priority) : []
  }

  const getTodayTasks = () => {
    if (!Array.isArray(tasks)) return []
    
    const today = new Date().toDateString()
    return tasks.filter(task => {
      if (!task.deadline) return false
      return new Date(task.deadline).toDateString() === today
    })
  }

  const refreshTasks = () => {
    loadTasks()
  }

  const value = {
    tasks: Array.isArray(tasks) ? tasks : [],  // Ensure tasks is always an array
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    getTasksByCategory,
    getTasksByPriority,
    getTodayTasks,
    refreshTasks
  }

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

export const useTasks = () => useContext(TaskContext)