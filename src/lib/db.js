import mysql from 'mysql2/promise'

let pool = null

// Simple connect() method for compatibility
async function connect() {
  if (pool) {
    return pool
  }
  
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'time_manage_sphere',
      port: process.env.DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 10,
      idleTimeout: 60000,
      queueLimit: 0,
    })
    
    console.log('✅ Database connected successfully')
    return pool
  } catch (error) {
    console.error('❌ Database connection failed:', error.message)
    throw error
  }
}

// Auto-connect for query method
async function getPool() {
  if (!pool) {
    await connect()
  }
  return pool
}

async function query(sql, params = []) {
  const pool = await getPool()
  try {
    const [rows] = await pool.execute(sql, params)
    return rows
  } catch (error) {
    console.error('❌ Database query error:', error.message)
    throw error
  }
}

async function execute(sql, params = []) {
  return query(sql, params)
}

async function getConnection() {
  const pool = await getPool()
  return pool.getConnection()
}

async function healthCheck() {
  try {
    await query('SELECT 1')
    return { healthy: true, timestamp: new Date().toISOString() }
  } catch (error) {
    return { healthy: false, error: error.message, timestamp: new Date().toISOString() }
  }
}

async function close() {
  if (pool) {
    await pool.end()
    pool = null
    console.log('🔒 Database connections closed')
  }
}

// Export
const db = { connect, query, execute, getConnection, healthCheck, close }
export default db
export { connect, query, execute, getConnection, healthCheck, close }