import { healthCheck } from '@/lib/db'

export async function GET() {
  try {
    const health = await healthCheck()
    
    if (health.healthy) {
      return Response.json({
        status: 'healthy',
        timestamp: health.timestamp,
        message: 'Database connection is working properly'
      })
    } else {
      return Response.json({
        status: 'unhealthy',
        timestamp: health.timestamp,
        error: health.error,
        message: 'Database connection failed'
      }, { status: 503 })
    }
  } catch (error) {
    return Response.json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message,
      message: 'Failed to check database health'
    }, { status: 500 })
  }
}