import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'
import db from '@/lib/db'

export async function POST(request) {
  try {
    console.log('Document upload request received')
    
    // Get authorization token
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
    
    // Parse form data
    const formData = await request.formData()
    const file = formData.get('document')
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    const fileName = formData.get('fileName') || file.name
    const fileType = formData.get('fileType') || file.type

    // Validate file type
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
    
    if (!validTypes.includes(fileType)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only PDF, Word, Excel, and text files are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Create uploads directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'documents')
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const extension = fileName.split('.').pop()
    const uniqueFilename = `doc_${decoded.userId}_${timestamp}.${extension}`
    const filepath = join(uploadDir, uniqueFilename)

    // Save file
    await writeFile(filepath, buffer)

    // Generate public URL
    const fileUrl = `/uploads/documents/${uniqueFilename}`

    // REMOVED: await db.connect()
    
    // First, create the user_documents table if it doesn't exist
    await db.execute(`
      CREATE TABLE IF NOT EXISTS user_documents (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_url VARCHAR(500) NOT NULL,
        file_type VARCHAR(100) NOT NULL,
        file_size INT NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `)

    // Insert document record
    await db.execute(
      `INSERT INTO user_documents (user_id, file_name, file_url, file_type, file_size) 
       VALUES (?, ?, ?, ?, ?)`,
      [decoded.userId, fileName, fileUrl, fileType, file.size]
    )

    console.log('Document uploaded successfully:', fileUrl)

    return NextResponse.json({
      success: true,
      fileUrl: fileUrl,
      fileName: fileName,
      fileType: fileType,
      message: 'Document uploaded successfully'
    })

  } catch (error) {
    console.error('Document upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload document: ' + error.message },
      { status: 500 }
    )
  }
}

// Optional: GET endpoint to fetch user's documents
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
    
    const documents = await db.query(
      'SELECT * FROM user_documents WHERE user_id = ? ORDER BY uploaded_at DESC',
      [decoded.userId]
    )

    return NextResponse.json({
      success: true,
      documents: documents
    })

  } catch (error) {
    console.error('Get documents error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch documents: ' + error.message },
      { status: 500 }
    )
  }
}