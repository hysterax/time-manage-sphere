import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import db from '@/lib/db'

export async function GET(request) {
  console.log('=== GET TASKS ===')
  
  try {
    const authHeader = request.headers.get('authorization')
    console.log('Auth header:', authHeader ? 'Present' : 'Missing')
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    
    // Verify token
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
      console.log('Token verified, userId:', decoded.userId)
    } catch (jwtError) {
      console.error('JWT error:', jwtError.message)
      return NextResponse.json(
        { error: 'Invalid token: ' + jwtError.message },
        { status: 401 }
      )
    }
    
    // Get database connection
    console.log('Getting database connection...')
    let connection
    try {
      // CHANGE FROM: connection = await db.connect()
      // CHANGE TO:
      connection = await db.getConnection()
      console.log('Database connection obtained')
    } catch (dbError) {
      console.error('Database connection error:', dbError.message)
      return NextResponse.json(
        { error: 'Database connection failed: ' + dbError.message },
        { status: 500 }
      )
    }
    
    try {
      // Get user's tasks
      console.log('Querying tasks for user:', decoded.userId)
      const [tasks] = await connection.query(
        `SELECT * FROM tasks 
         WHERE user_id = ? 
         ORDER BY 
           CASE 
             WHEN deadline IS NULL THEN 1
             ELSE 0
           END,
           deadline ASC,
           FIELD(priority, 'urgent', 'high', 'medium', 'low'),
           created_at DESC`,
        [decoded.userId]
      )

      console.log('Tasks found:', tasks.length)
      
      return NextResponse.json({
        tasks: tasks || [],  // Always return an array
        count: tasks.length
      })
    } finally {
      if (connection) {
        // CHANGE FROM: await connection.end()
        // CHANGE TO: release the connection back to pool
        await connection.release()
        console.log('Database connection released')
      }
    }
  } catch (error) {
    console.error('Get tasks error:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error.message 
      },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  console.log('=== CREATE TASK ===')
  
  try {
    const authHeader = request.headers.get('authorization')
    console.log('Auth header:', authHeader ? 'Present' : 'Missing')
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    
    // Verify token
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
      console.log('Token verified, userId:', decoded.userId)
    } catch (jwtError) {
      console.error('JWT error:', jwtError.message)
      return NextResponse.json(
        { error: 'Invalid token: ' + jwtError.message },
        { status: 401 }
      )
    }
    
    // Parse request body
    const body = await request.json()
    console.log('Request body:', body)
    
    // Validate required fields
    if (!body.title || body.title.trim() === '') {
      return NextResponse.json(
        { error: 'Task title is required' },
        { status: 400 }
      )
    }
    
    // Get database connection
    console.log('Getting database connection...')
    let connection
    try {
      // CHANGE FROM: connection = await db.connect()
      // CHANGE TO:
      connection = await db.getConnection()
      console.log('Database connection obtained')
    } catch (dbError) {
      console.error('Database connection error:', dbError.message)
      return NextResponse.json(
        { error: 'Database connection failed: ' + dbError.message },
        { status: 500 }
      )
    }
    
    try {
      // Check if user exists
      const [users] = await connection.query(
        'SELECT id FROM users WHERE id = ?',
        [decoded.userId]
      )
      
      if (users.length === 0) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }
      
      // Insert task
      console.log('Inserting task for user:', decoded.userId)
      const [result] = await connection.execute(
        `INSERT INTO tasks (
          user_id, title, description, priority, category, 
          duration, deadline, completed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          decoded.userId,
          body.title,
          body.description || '',
          body.priority || 'medium',
          body.category || 'work',
          body.duration || 60,
          body.deadline || null,
          false
        ]
      )

      console.log('Task inserted, ID:', result.insertId)

      // Get the created task
      const [tasks] = await connection.query(
        'SELECT * FROM tasks WHERE id = ?',
        [result.insertId]
      )

      console.log('Task created successfully:', tasks[0])

      return NextResponse.json({
        message: 'Task created successfully',
        task: tasks[0]
      })
    } finally {
      if (connection) {
        // CHANGE FROM: await connection.end()
        // CHANGE TO: release the connection back to pool
        await connection.release()
        console.log('Database connection released')
      }
    }
  } catch (error) {
    console.error('Create task error:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error.message 
      },
      { status: 500 }
    )
  }
}