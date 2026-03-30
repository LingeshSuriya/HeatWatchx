const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'heatwave_db',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || undefined,
})

pool.on('connect', () => {
  console.log('[DB] PostgreSQL connected')
})

pool.on('error', (err) => {
  console.error('[DB] Unexpected error:', err.message)
})

module.exports = pool
