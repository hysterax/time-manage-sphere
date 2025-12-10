import db from '@/lib/db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

export async function GET(request) {
  console.log('🔍 GET /api/auth called')
  try {
    const authHeader = request.headers.get('Authorization')
    console.log('🔑 Auth header:', authHeader)
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No Bearer token in header')
      return Response.json(
        { error: 'Authorization header required' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    console.log('🔑 Token to verify:', token)
    
    if (!token) {
      console.log('❌ No token provided')
      return Response.json(
        { error: 'Token required' },
        { status: 400 }
      )
    }

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET)
      console.log('✅ Token decoded:', decoded)
      
      // Get user details from database using user ID from token
      const users = await db.query(
        'SELECT id, email, name, created_at FROM users WHERE id = ?',
        [decoded.userId]
      )
      console.log('📊 Found users:', users.length)

      if (users.length === 0) {
        console.log('❌ User not found')
        return Response.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }

      console.log('✅ Auth successful for user:', users[0].email)
      return Response.json({
        user: users[0]
      })

    } catch (jwtError) {
      console.error('❌ JWT verification failed:', jwtError.message)
      
      // Check if token exists in sessions table (for backward compatibility)
      const sessions = await db.query(
        'SELECT user_id FROM sessions WHERE token = ?',
        [token]
      )
      
      if (sessions.length > 0) {
        console.log('📝 Old session token found, migrating to JWT...')
        const userId = sessions[0].user_id
        
        // Get user
        const users = await db.query(
          'SELECT id, email, name, created_at FROM users WHERE id = ?',
          [userId]
        )
        
        if (users.length > 0) {
          // Create new JWT token
          const newToken = jwt.sign(
            { userId: users[0].id, email: users[0].email },
            JWT_SECRET,
            { expiresIn: '7d' }
          )
          
          // Update session with new token
          await db.query(
            'UPDATE sessions SET token = ? WHERE token = ?',
            [newToken, token]
          )
          
          return Response.json({
            user: users[0],
            token: newToken
          })
        }
      }
      
      return Response.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

  } catch (error) {
    console.error('❌ Auth verification error:', error)
    console.error('❌ Error message:', error.message)
    
    if (error.message.includes('Pool is closed')) {
      return Response.json(
        { 
          error: 'Database connection issue',
          message: 'Please try again',
          code: 'DB_CONNECTION_ERROR'
        },
        { status: 503 }
      )
    }
    
    return Response.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  console.log('🔑 POST /api/auth called')
  try {
    const body = await request.json()
    console.log('📦 Request body:', body)
    const { type, email, password, name } = body

    if (type === 'login') {
      console.log('🔐 Processing login for:', email)
      
      // LOGIN
      if (!email || !password) {
        console.log('❌ Missing email or password')
        return Response.json(
          { error: 'Email and password are required' },
          { status: 400 }
        )
      }

      console.log('🔍 Querying database for user:', email)
      
      // Find user by email
      const users = await db.query(
        'SELECT id, email, password, name, created_at FROM users WHERE email = ?',
        [email]
      )
      console.log('📊 Found users:', users.length)

      if (users.length === 0) {
        console.log('❌ User not found')
        return Response.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      const user = users[0]
      console.log('👤 User found:', user.email)

      // Verify password
      console.log('🔐 Verifying password...')
      const passwordValid = await bcrypt.compare(password, user.password)
      console.log('🔐 Password valid:', passwordValid)
      
      if (!passwordValid) {
        console.log('❌ Invalid password')
        return Response.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      // Create JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      )
      
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7) // 7 days from now

      console.log('📝 Creating session with JWT token')
      // Store token in sessions table
      await db.query(
        'INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)',
        [user.id, token, expiresAt]
      )

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user

      console.log('✅ Login successful')
      return Response.json({
        token: token,
        user: userWithoutPassword
      })

    } else if (type === 'register') {
      console.log('📝 Processing registration for:', email)
      
      // REGISTER
      if (!email || !password || !name) {
        console.log('❌ Missing fields')
        return Response.json(
          { error: 'All fields are required' },
          { status: 400 }
        )
      }

      // Check if user already exists
      console.log('🔍 Checking if user exists:', email)
      const existingUsers = await db.query(
        'SELECT id FROM users WHERE email = ?',
        [email]
      )

      if (existingUsers.length > 0) {
        console.log('❌ User already exists')
        return Response.json(
          { error: 'User with this email already exists' },
          { status: 409 }
        )
      }

      // Hash password
      console.log('🔑 Hashing password...')
      const hashedPassword = await bcrypt.hash(password, 10)

      // Create user
      console.log('👤 Creating user...')
      const result = await db.query(
        'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
        [email, hashedPassword, name]
      )

      const userId = result.insertId
      console.log('✅ User created with ID:', userId)

      // Create JWT token
      const token = jwt.sign(
        { userId: userId, email: email },
        JWT_SECRET,
        { expiresIn: '7d' }
      )
      
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7) // 7 days from now

      console.log('📝 Creating session with JWT token')
      await db.query(
        'INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)',
        [userId, token, expiresAt]
      )

      // Get user without password
      console.log('🔍 Getting user details...')
      const [newUser] = await db.query(
        'SELECT id, email, name, created_at FROM users WHERE id = ?',
        [userId]
      )

      console.log('✅ Registration successful')
      return Response.json({
        token: token,
        user: newUser
      })

    } else {
      console.log('❌ Invalid request type:', type)
      return Response.json(
        { error: 'Invalid request type' },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('❌ Auth API error:', error)
    console.error('❌ Error message:', error.message)
    
    if (error.message.includes('Pool is closed')) {
      return Response.json(
        { 
          error: 'Database connection issue',
          message: 'Please try again' 
        },
        { status: 503 }
      )
    }
    
    return Response.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  console.log('🚪 DELETE /api/auth called')
  try {
    const authHeader = request.headers.get('Authorization')
    console.log('🔑 Auth header:', authHeader)
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No auth header')
      return Response.json(
        { error: 'Authorization header required' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    console.log('🔑 Token to delete:', token)

    // Delete session by token
    console.log('🗑️ Deleting session...')
    await db.query(
      'DELETE FROM sessions WHERE token = ?',
      [token]
    )

    console.log('✅ Logout successful')
    return Response.json({ 
      success: true,
      message: 'Logged out successfully' 
    })

  } catch (error) {
    console.error('❌ Logout error:', error)
    console.error('❌ Error message:', error.message)
    
    if (error.message.includes('Pool is closed')) {
      return Response.json(
        { 
          error: 'Database connection issue',
          message: 'Please try again' 
        },
        { status: 503 }
      )
    }
    
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}