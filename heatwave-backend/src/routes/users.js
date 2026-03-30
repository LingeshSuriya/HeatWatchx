const router = require('express').Router()
const pool   = require('../../config/db')
const { loadUsersIntoRegions, getRegionForUser } = require('../services/regionService')

router.get('/', async (req, res, next) => {
  try {
    const { role } = req.query
    const query = role
      ? 'SELECT * FROM users WHERE role = $1 ORDER BY name'
      : 'SELECT * FROM users ORDER BY name'
    const { rows } = await pool.query(query, role ? [role] : [])
    res.json({ success: true, data: rows })
  } catch (err) { next(err) }
})

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id])
    if (!rows.length) return res.status(404).json({ success: false, error: 'User not found' })
    res.json({ success: true, data: rows[0] })
  } catch (err) { next(err) }
})

router.post('/', async (req, res, next) => {
  try {
    const { name, role, phone, lat, lng } = req.body
    if (!name || !role)
      return res.status(400).json({ success: false, error: 'name and role are required' })
    const { rows } = await pool.query(
      'INSERT INTO users (name, role, phone, lat, lng) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, role, phone || null, lat || null, lng || null]
    )
    // Reload region map to include new user
    await loadUsersIntoRegions()
    res.status(201).json({ success: true, data: rows[0] })
  } catch (err) { next(err) }
})

// PATCH /api/users/:id/location
// Updates user coordinates AND reloads region assignments
// Also returns which region they now belong to
router.patch('/:id/location', async (req, res, next) => {
  try {
    const { lat, lng } = req.body
    if (!lat || !lng)
      return res.status(400).json({ success: false, error: 'lat and lng are required' })

    const { rows } = await pool.query(
      'UPDATE users SET lat = $1, lng = $2 WHERE id = $3 RETURNING *',
      [parseFloat(lat), parseFloat(lng), req.params.id]
    )
    if (!rows.length) return res.status(404).json({ success: false, error: 'User not found' })

    // Reload region assignments after location change
    await loadUsersIntoRegions()

    const region = getRegionForUser(parseFloat(lat), parseFloat(lng))

    res.json({
      success: true,
      data: rows[0],
      region,  // tells client which room to join
    })
  } catch (err) { next(err) }
})

module.exports = router