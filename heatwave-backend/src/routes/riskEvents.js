
const router = require('express').Router()
const pool   = require('../../config/db')

router.get('/', async (req, res, next) => {
  try {
    const { user_id, limit = 50 } = req.query
    let query, params
    if (user_id) {
      query  = 'SELECT * FROM risk_events WHERE user_id = $1 ORDER BY recorded_at DESC LIMIT $2'
      params = [user_id, parseInt(limit)]
    } else {
      query  = 'SELECT * FROM risk_events ORDER BY recorded_at DESC LIMIT $1'
      params = [parseInt(limit)]
    }
    const { rows } = await pool.query(query, params)
    res.json({ success: true, data: rows })
  } catch (err) { next(err) }
})

router.get('/summary', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT risk_level, COUNT(*) as count
      FROM risk_events
      WHERE recorded_at >= NOW() - INTERVAL '24 hours'
      GROUP BY risk_level
    `)
    const summary = { safe: 0, caution: 0, high: 0, critical: 0 }
    rows.forEach(r => { summary[r.risk_level] = parseInt(r.count) })
    res.json({ success: true, data: summary })
  } catch (err) { next(err) }
})

router.post('/', async (req, res, next) => {
  try {
    const { user_id, risk_level, temperature, humidity, heat_index } = req.body
    if (!user_id || !risk_level || !temperature || !humidity || !heat_index)
      return res.status(400).json({ success: false, error: 'All fields are required' })
    const alertSent = risk_level === 'high' || risk_level === 'critical'
    const { rows } = await pool.query(
      `INSERT INTO risk_events (user_id, risk_level, temperature, humidity, heat_index, alert_sent)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [user_id, risk_level, temperature, humidity, heat_index, alertSent]
    )
    res.status(201).json({ success: true, data: rows[0] })
  } catch (err) { next(err) }
})

module.exports = router
