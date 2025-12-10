const mysql = require('mysql2/promise')
require('dotenv').config()

async function initializeDatabase() {
  let connection
  
  try {
    // Connect without selecting database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    })

    console.log('🔌 Connected to MySQL server')

    // Create database if it doesn't exist
    await connection.execute(
      `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'time_manage_sphere'}`
    )
    console.log(`✅ Database created or already exists`)

    // Use the database
    await connection.execute(
      `USE ${process.env.DB_NAME || 'time_manage_sphere'}`
    )

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        reset_token VARCHAR(255),
        reset_token_expiry TIMESTAMP NULL,
        INDEX idx_email (email)
      )
    `)
    console.log('✅ Users table created')

    // Create tasks table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        category ENUM('work', 'personal', 'health', 'learning', 'other') DEFAULT 'work',
        duration INT DEFAULT 60,
        deadline TIMESTAMP NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_deadline (deadline),
        INDEX idx_completed (completed)
      )
    `)
    console.log('✅ Tasks table created')

    // Create sessions table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        token VARCHAR(500) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_token (token(100)),
        INDEX idx_user_id (user_id)
      )
    `)
    console.log('✅ Sessions table created')

    // Create user_settings table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS user_settings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT UNIQUE NOT NULL,
        notifications BOOLEAN DEFAULT TRUE,
        dark_mode BOOLEAN DEFAULT FALSE,
        auto_save BOOLEAN DEFAULT TRUE,
        time_format ENUM('12h', '24h') DEFAULT '24h',
        language VARCHAR(10) DEFAULT 'en',
        timezone VARCHAR(50) DEFAULT 'UTC',
        default_task_duration INT DEFAULT 60,
        break_duration INT DEFAULT 5,
        daily_goal INT DEFAULT 8,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `)
    console.log('✅ User settings table created')

    console.log('\n🎉 Database initialization completed successfully!')
    console.log('\n📊 Database Structure:')
    console.log('├── users (user accounts)')
    console.log('├── tasks (user tasks)')
    console.log('├── sessions (user sessions)')
    console.log('└── user_settings (user preferences)')

  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
      console.log('\n🔌 Database connection closed')
    }
  }
}

// Run initialization
initializeDatabase()