const router = require('express').Router()
const pool   = require('../../config/db')
const { fetchNearbySpotsFromOSM, haversineDistance } = require('../services/overpassService')

// GET /api/cool-spots?lat=&lng=&radius=5&source=osm|db
router.get('/', async (req, res, next) => {
  try {
    const { lat, lng, radius = 5, source } = req.query

    // ── CASE 1: No user location — return all DB spots ──────────────────────
    if (!lat || !lng) {
      const { type } = req.query
      const query    = type
        ? 'SELECT * FROM cooling_spots WHERE type = $1 ORDER BY name'
        : 'SELECT * FROM cooling_spots ORDER BY type, name'
      const { rows } = await pool.query(query, type ? [type] : [])
      return res.json({ success: true, data: rows, source: 'db' })
    }

    const userLat = parseFloat(lat)
    const userLng = parseFloat(lng)
    const radiusKm = parseFloat(radius)

    // ── CASE 2: User location provided — try OSM first ──────────────────────
    if (source !== 'db') {
      const osmSpots = await fetchNearbySpotsFromOSM(userLat, userLng, radiusKm)

      if (osmSpots.length > 0) {
        return res.json({
          success:       true,
          data:          osmSpots,
          source:        'osm',
          user_location: { lat: userLat, lng: userLng },
          count:         osmSpots.length,
        })
      }

      // OSM returned nothing — fall through to DB
      console.log('[CoolSpots] OSM returned 0 results, falling back to DB')
    }

    // ── CASE 3: Fall back to DB spots with distance calc ────────────────────
    const { rows } = await pool.query('SELECT * FROM cooling_spots')
    const withDistance = rows
      .map(spot => ({
        ...spot,
        distance_km: haversineDistance(userLat, userLng, spot.lat, spot.lng),
        source: 'db',
      }))
      .filter(spot => spot.distance_km <= radiusKm * 2) // looser radius for fallback
      .sort((a, b) => a.distance_km - b.distance_km)

    res.json({
      success:       true,
      data:          withDistance,
      source:        'db_fallback',
      user_location: { lat: userLat, lng: userLng },
      count:         withDistance.length,
      note:          withDistance.length === 0
        ? 'No spots found nearby. Try increasing search radius.'
        : undefined,
    })

  } catch (err) { next(err) }
})

// POST /api/cool-spots — manually add a spot to DB
router.post('/', async (req, res, next) => {
  try {
    const { name, type, lat, lng, address } = req.body
    if (!name || !type || !lat || !lng)
      return res.status(400).json({ success: false, error: 'name, type, lat, lng are required' })
    const validTypes = ['ac_shelter', 'water_point', 'shade', 'medical']
    if (!validTypes.includes(type))
      return res.status(400).json({ success: false, error: 'Invalid type' })
    const { rows } = await pool.query(
      'INSERT INTO cooling_spots (name, type, lat, lng, address) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, type, lat, lng, address || null]
    )
    res.status(201).json({ success: true, data: rows[0] })
  } catch (err) { next(err) }
})

// DELETE /api/cool-spots/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM cooling_spots WHERE id = $1 RETURNING id', [req.params.id]
    )
    if (!rows.length) return res.status(404).json({ success: false, error: 'Spot not found' })
    res.json({ success: true, message: 'Deleted' })
  } catch (err) { next(err) }
})

module.exports = router