'use client'

import { useEffect } from 'react'
import db from '@/lib/db'

export function DatabaseProvider({ children }) {
  useEffect(() => {
    // Initialize database on client mount (for client components)
    const initDb = async () => {
      try {
        await db.query('SELECT 1')
        console.log('✅ Database ready')
      } catch (error) {
        console.error('⚠️ Database initialization failed:', error)
      }
    }
    
    initDb()
    
    // Cleanup on unmount
    return () => {
      // Note: In production, connections are managed by the pool
    }
  }, [])
  
  return children
}