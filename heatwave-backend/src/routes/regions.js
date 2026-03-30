const router = require('express').Router()
const { getAllRegions, getRegionByKey, getRegionForUser } = require('../services/regionService')

router.get('/', (req, res) => {
  const regions = getAllRegions()
  res.json({ success: true, data: regions })
})

router.get('/:key', (req, res) => {
  const region = getRegionByKey(req.params.key)
  if (!region) {
    return res.status(404).json({ success: false, error: `Region '${req.params.key}' not found or has no users` })
  }
  res.json({
    success: true,
    data: {
      key:        region.key,
      label:      region.label,
      user_count: region.userIds.size,
      weather:    region.weather,
      risk:       region.risk,
      updated_at: region.updatedAt,
    },
  })
})

router.get('/resolve', (req, res) => {
  const { lat, lng } = req.query
  if (!lat || !lng) {
    return res.status(400).json({ success: false, error: 'lat and lng are required' })
  }
  const region = getRegionForUser(parseFloat(lat), parseFloat(lng))
  res.json({ success: true, data: region })
})

module.exports = router