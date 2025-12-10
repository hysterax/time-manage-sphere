import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import db from '@/lib/db'

export async function GET(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
    const { id } = params
    
    // REMOVED: await db.connect()
    
    // Get task using db.query() (auto-connects)
    const tasks = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, decoded.userId]
    )

    if (tasks.length === 0) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      task: tasks[0]
    })
  } catch (error) {
    console.error('Get task error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
    const { id } = params
    const body = await request.json()
    
    // REMOVED: await db.connect()
    
    // Check if task exists and belongs to user
    const existingTasks = await db.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, decoded.userId]
    )

    if (existingTasks.length === 0) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    // Build update query dynamically
    const updates = []
    const values = []
    
    const allowedFields = [
      'title', 'description', 'priority', 'category',
      'duration', 'deadline', 'completed'
    ]

    allowedFields.forEach(field => {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`)
        values.push(body[field])
      }
    })

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      )
    }

    values.push(id, decoded.userId)

    // Update task
    await db.query(
      `UPDATE tasks SET ${updates.join(', ')} 
       WHERE id = ? AND user_id = ?`,
      values
    )

    // Get updated task
    const tasks = await db.query(
      'SELECT * FROM tasks WHERE id = ?',
      [id]
    )

    return NextResponse.json({
      message: 'Task updated successfully',
      task: tasks[0]
    })
  } catch (error) {
    console.error('Update task error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
    const { id } = params
    
    // REMOVED: await db.connect()
    
    // Check if task exists and belongs to user
    const existingTasks = await db.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [id, decoded.userId]
    )

    if (existingTasks.length === 0) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    // Delete task
    await db.query(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [id, decoded.userId]
    )

    return NextResponse.json({
      message: 'Task deleted successfully'
    })
  } catch (error) {
    console.error('Delete task error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    )
  }
}