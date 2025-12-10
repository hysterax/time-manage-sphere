export async function PUT(request) {
  try {
    console.log('PUT settings request received')
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      console.log('No authorization header')
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    
    // Verify token
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
      console.log('User ID from token:', decoded.userId)
    } catch (jwtError) {
      console.error('JWT verification failed:', jwtError.message)
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    console.log('Update request body:', JSON.stringify(body, null, 2))
    console.log('User ID:', decoded.userId)
    

    // Update user profile - ONLY update name and email in users table
    if (body.name || body.email) {
      const updates = []
      const values = []
      
      if (body.name !== undefined && body.name !== null) {
        updates.push('name = ?')
        values.push(body.name)
      }
      
      if (body.email !== undefined && body.email !== null) {
        updates.push('email = ?')
        values.push(body.email)
      }
      
      // DO NOT update profile_picture in users table via this endpoint
      // profile_picture should only be updated via upload API
      
      if (updates.length > 0) {
        values.push(decoded.userId)
        
        console.log('Updating user profile with:', updates.join(', '))
        
        try {
          await db.execute(
            `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
            values
          )
          console.log('User profile updated successfully')
        } catch (updateError) {
          console.error('Error updating user profile:', updateError)
          // Don't throw error here, just log it
          console.log('Continuing with settings update despite profile update error')
        }
      }
    }

    // Update user settings - REMOVE profile_picture from allowedSettings
    // profile_picture should only be stored in users table, not user_settings
    const allowedSettings = [
      'notifications', 
      'dark_mode', 
      'auto_save', 
      'time_format',
      'language', 
      'timezone', 
      'default_task_duration',
      'break_duration', 
      'daily_goal',
      'email_notifications', 
      'sound_notifications', 
      'weekly_report'
      // REMOVED: 'profile_picture' - this should only be in users table
    ]

    const settingUpdates = []
    const settingValues = []

    console.log('Processing settings update...')
    allowedSettings.forEach(setting => {
      if (body[setting] !== undefined && body[setting] !== null) {
        settingUpdates.push(`${setting} = ?`)
        settingValues.push(body[setting])
        console.log(`  - ${setting}: ${body[setting]}`)
      }
    })

    if (settingUpdates.length > 0) {
      settingValues.push(decoded.userId)
      
      console.log('Final SQL SET clause:', settingUpdates.join(', '))
      console.log('Values to update:', settingValues)
      
      try {
        // Check if user_settings table exists
        const [tableCheck] = await db.query(
          "SHOW TABLES LIKE 'user_settings'"
        )
        
        if (!tableCheck || tableCheck.length === 0) {
          // Create the table if it doesn't exist - WITHOUT profile_picture column
          console.log('Creating user_settings table...')
          await db.execute(`
            CREATE TABLE user_settings (
              id INT PRIMARY KEY AUTO_INCREMENT,
              user_id INT NOT NULL UNIQUE,
              notifications BOOLEAN DEFAULT TRUE,
              dark_mode BOOLEAN DEFAULT FALSE,
              auto_save BOOLEAN DEFAULT TRUE,
              time_format VARCHAR(10) DEFAULT '24h',
              language VARCHAR(10) DEFAULT 'en',
              timezone VARCHAR(50) DEFAULT 'UTC',
              default_task_duration INT DEFAULT 60,
              break_duration INT DEFAULT 5,
              daily_goal INT DEFAULT 8,
              email_notifications BOOLEAN DEFAULT TRUE,
              sound_notifications BOOLEAN DEFAULT TRUE,
              weekly_report BOOLEAN DEFAULT TRUE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
          `)
        } else {
          // Check if profile_picture column exists and remove it if it does
          try {
            const [columns] = await db.query(
              "SHOW COLUMNS FROM user_settings LIKE 'profile_picture'"
            )
            if (columns && columns.length > 0) {
              console.log('Removing profile_picture column from user_settings table...')
              await db.execute(
                "ALTER TABLE user_settings DROP COLUMN profile_picture"
              )
            }
          } catch (columnError) {
            console.log('Error checking/removing profile_picture column:', columnError.message)
          }
        }

        // Check if settings exist
        const [existingSettings] = await db.query(
          'SELECT id FROM user_settings WHERE user_id = ?',
          [decoded.userId]
        )

        console.log('Existing settings found:', existingSettings ? existingSettings.length : 0)

        if (!existingSettings || existingSettings.length === 0) {
          console.log('Creating new settings row')
          
          // Build INSERT query with all columns that have values
          const insertFields = ['user_id']
          const insertValues = [decoded.userId]
          
          allowedSettings.forEach(setting => {
            if (body[setting] !== undefined && body[setting] !== null) {
              insertFields.push(setting)
              insertValues.push(body[setting])
            }
          })
          
          const placeholders = insertValues.map(() => '?').join(', ')
          
          console.log('INSERT fields:', insertFields)
          console.log('INSERT values:', insertValues)
          
          await db.execute(
            `INSERT INTO user_settings (${insertFields.join(', ')}) 
             VALUES (${placeholders})`,
            insertValues
          )
        } else {
          // Update existing settings
          console.log('Updating existing settings')
          await db.execute(
            `UPDATE user_settings SET ${settingUpdates.join(', ')} 
             WHERE user_id = ?`,
            settingValues
          )
        }
      } catch (settingsError) {
        console.error('Error updating settings:', settingsError)
        throw new Error('Failed to update settings: ' + settingsError.message)
      }
    } else {
      console.log('No settings to update')
    }

    // Get updated data
    let user = {}
    let settings = {}
    
    try {
      const [users] = await db.query(
        'SELECT id, email, name, profile_picture FROM users WHERE id = ?',
        [decoded.userId]
      )

      if (users && users.length > 0) {
        user = users[0]
      }

      const [settingsResult] = await db.query(
        'SELECT * FROM user_settings WHERE user_id = ?',
        [decoded.userId]
      )

      if (settingsResult && settingsResult.length > 0) {
        settings = settingsResult[0]
        // Add profile_picture from users table to settings response
        settings.profile_picture = user.profile_picture || ''
      } else {
        // If no settings exist, create empty settings object with profile_picture
        settings = { profile_picture: user.profile_picture || '' }
      }
    } catch (fetchError) {
      console.log('Error fetching updated data:', fetchError.message)
      // Continue with empty objects if fetch fails
    }

    console.log('Update successful, returning response')
    
    return NextResponse.json({
      message: 'Settings updated successfully',
      user: user,
      settings: settings
    })
  } catch (error) {
    console.error('Update settings error details:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    )
  }
}