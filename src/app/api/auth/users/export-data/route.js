import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import db from '@/lib/db'

export async function GET(request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
    
    // REMOVED: await db.connect()

    // Get user data
    const users = await db.query(
      'SELECT id, email, name, profile_picture, created_at FROM users WHERE id = ?',
      [decoded.userId]
    )

    // Get user settings
    const settings = await db.query(
      'SELECT * FROM user_settings WHERE user_id = ?',
      [decoded.userId]
    )

    const exportData = {
      user: users[0],
      settings: settings[0] || {},
      exportDate: new Date().toISOString(),
      exportVersion: '1.0'
    }

    return NextResponse.json(exportData)

  } catch (error) {
    console.error('Export data error:', error)
    return NextResponse.json(
      { error: 'Failed to export data: ' + error.message },
      { status: 500 }
    )
  }
}