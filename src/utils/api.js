// API base URL
const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

// Generic API request function
export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token')
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'API request failed')
  }
  
  return response.json()
}

// Auth API calls
export const authAPI = {
  login: (email, password) => 
    apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ email, password, type: 'login' })
    }),
    
  register: (userData) =>
    apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ ...userData, type: 'register' })
    }),
    
  forgotPassword: (email) =>
    apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),
    
  resetPassword: (token, password) =>
    apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password })
    })
}

// Tasks API calls
export const tasksAPI = {
  getTasks: () => apiRequest('/api/tasks'),
  
  createTask: (taskData) =>
    apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    }),
    
  updateTask: (id, taskData) =>
    apiRequest(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(taskData)
    }),
    
  deleteTask: (id) =>
    apiRequest(`/api/tasks/${id}`, {
      method: 'DELETE'
    })
}

// Settings API calls
export const settingsAPI = {
  getSettings: () => apiRequest('/api/settings'),
  
  updateSettings: (settings) =>
    apiRequest('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    })
}