
const router = require('express').Router()
const pool   = require('../../config/db')

router.get('/', async (req, res, next) => {
  try {
    const { user_id } = req.query
    const query = user_id
      ? 'SELECT * FROM exposure_sessions WHERE user_id = $1 ORDER BY start_time DESC LIMIT 20'
      : 'SELECT * FROM exposure_sessions ORDER BY start_time DESC LIMIT 50'
    const { rows } = await pool.query(query, user_id ? [user_id] : [])
    res.json({ success: true, data: rows })
  } catch (err) { next(err) }
})

router.post('/start', async (req, res, next) => {
  try {
    const { user_id } = req.body
    if (!user_id) return res.status(400).json({ success: false, error: 'user_id is required' })
    await pool.query(
      'UPDATE exposure_sessions SET end_time = NOW() WHERE user_id = $1 AND end_time IS NULL',
      [user_id]
    )
    const { rows } = await pool.query(
      'INSERT INTO exposure_sessions (user_id) VALUES ($1) RETURNING *',
      [user_id]
    )
    res.status(201).json({ success: true, data: rows[0] })
  } catch (err) { next(err) }
})

router.post('/stop', async (req, res, next) => {
  try {
    const { user_id, max_risk_level } = req.body
    if (!user_id) return res.status(400).json({ success: false, error: 'user_id is required' })
    const { rows } = await pool.query(
      `UPDATE exposure_sessions
       SET end_time = NOW(),
           max_risk_level = $1,
           duration_minutes = ROUND(EXTRACT(EPOCH FROM (NOW() - start_time)) / 60)
       WHERE user_id = $2 AND end_time IS NULL
       RETURNING *`,
      [max_risk_level || 'safe', user_id]
    )
    if (!rows.length) return res.status(404).json({ success: false, error: 'No active session found' })
    res.json({ success: true, data: rows[0] })
  } catch (err) { next(err) }
})

module.exports = router
