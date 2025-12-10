import { NextResponse } from 'next/server'
import crypto from 'crypto'
import db from '@/lib/db'

export async function POST(request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Check if user exists
    const [users] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

    if (users.length === 0) {
      // For security, don't reveal if user exists
      return NextResponse.json({
        message: 'If an account exists with this email, you will receive reset instructions.'
      })
    }

    const user = users[0]

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenExpiry = new Date(Date.now() + 3600000) // 1 hour from now

    // Store reset token in database
    await db.execute(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
      [resetToken, resetTokenExpiry, user.id]
    )

    // In production, you would send an email here
    // For now, we'll log the reset link
    const resetLink = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`
    console.log(`Password reset link for ${email}: ${resetLink}`)

    return NextResponse.json({
      message: 'If an account exists with this email, you will receive reset instructions.',
      // For development only - remove in production
      resetLink
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}