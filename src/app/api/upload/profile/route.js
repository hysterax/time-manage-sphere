import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'
import db from '@/lib/db'

export async function POST(request) {
  try {
    console.log('=== Profile Upload API Called ===')
    
    // Get authorization token
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('No valid authorization header')
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    console.log('Token received')
    
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this')
      console.log('User ID from token:', decoded.userId)
    } catch (jwtError) {
      console.error('JWT verification failed:', jwtError.message)
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }
    
    // Parse form data
    const formData = await request.formData()
    const file = formData.get('profile_picture')
    
    if (!file) {
      console.log('No file in form data')
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    console.log('File info:', {
      name: file.name,
      size: file.size,
      type: file.type
    })

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      console.log('Invalid file type:', file.type)
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      console.log('File too large:', file.size, 'Max allowed:', maxSize)
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 5MB.' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    console.log('File converted to buffer, size:', buffer.length)

    // Create uploads directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'profiles')
    console.log('Upload directory path:', uploadDir)
    
    if (!existsSync(uploadDir)) {
      console.log('Creating upload directory...')
      try {
        mkdirSync(uploadDir, { recursive: true })
        console.log('Upload directory created successfully')
      } catch (mkdirError) {
        console.error('Failed to create upload directory:', mkdirError)
        return NextResponse.json(
          { error: 'Server configuration error' },
          { status: 500 }
        )
      }
    }

    // Generate unique filename
    const timestamp = Date.now()
    const extension = file.name.split('.').pop() || 'jpg'
    const filename = `profile_${decoded.userId}_${timestamp}.${extension}`
    const filepath = join(uploadDir, filename)

    console.log('Saving file to:', filepath)

    // Save file
    try {
      await writeFile(filepath, buffer)
      console.log('File saved successfully to disk')
    } catch (writeError) {
      console.error('Failed to write file:', writeError)
      return NextResponse.json(
        { error: 'Failed to save file to server' },
        { status: 500 }
      )
    }

    // Generate public URL
    const fileUrl = `/uploads/profiles/${filename}`
    console.log('File URL:', fileUrl)

    // Update user profile in database
    try {
      console.log('Updating user profile picture in database...')
      
      // First check if user exists
      const users = await db.query(
        'SELECT id FROM users WHERE id = ?',
        [decoded.userId]
      )
      
      if (users.length === 0) {
        console.log('User not found in database')
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }

      console.log('Updating user profile picture in database...')
      await db.execute(
        'UPDATE users SET profile_picture = ? WHERE id = ?',
        [fileUrl, decoded.userId]
      )
      console.log('Database updated successfully')

      // Also update user_settings if it exists
      try {
        console.log('Checking for user_settings table...')
        const existingSettings = await db.query(
          'SELECT id FROM user_settings WHERE user_id = ?',
          [decoded.userId]
        )

        if (existingSettings.length > 0) {
          await db.execute(
            'UPDATE user_settings SET profile_picture = ? WHERE user_id = ?',
            [fileUrl, decoded.userId]
          )
          console.log('User settings updated')
        } else {
          console.log('No user_settings found for user')
        }
      } catch (settingsError) {
        console.log('Could not update user_settings:', settingsError.message)
        // This is okay, just log it
      }

    } catch (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        { error: 'Database error: ' + dbError.message },
        { status: 500 }
      )
    }

    console.log('=== Profile picture upload completed successfully ===')

    return NextResponse.json({
      success: true,
      imageUrl: fileUrl,
      message: 'Profile picture uploaded successfully'
    })

  } catch (error) {
    console.error('=== Profile upload ERROR ===')
    console.error('Error message:', error.message)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { error: `Failed to upload profile picture: ${error.message}` },
      { status: 500 }
    )
  }
}