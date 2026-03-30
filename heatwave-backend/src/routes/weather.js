const router  = require('express').Router()
const { getLatest, processAndBroadcast } = require('../services/weatherService')
const { getAllRegions } = require('../services/regionService')
const { calcHeatIndex, getRiskLevel, RISK_MESSAGES } = require('../services/heatIndex')

// GET /api/weather/current
// Returns highest-risk region as the "global" weather state
// (backward compatible with existing frontend)
router.get('/current', (req, res) => {
  const { weather, risk } = getLatest()
  if (!weather) {
    return res.status(503).json({ success: false, error: 'Weather data not yet available' })
  }
  const heatIndex = calcHeatIndex(Number(weather.temperature), Number(weather.humidity))
  res.json({
    success: true,
    data: {
      temperature: weather.temperature,
      humidity:    weather.humidity,
      heat_index:  heatIndex,
      risk_level:  risk,
      message:     RISK_MESSAGES[risk],
      city:        weather.city,
      timestamp:   new Date().toISOString(),
    },
  })
})

// GET /api/weather/all-regions
// NEW: returns current weather for every active region
router.get('/all-regions', (req, res) => {
  const regions = getAllRegions().filter(r => r.weather)
  res.json({ success: true, data: regions })
})

// POST /api/weather/calculate
router.post('/calculate', (req, res) => {
  const { temperature, humidity } = req.body
  if (temperature === undefined || humidity === undefined) {
    return res.status(400).json({ success: false, error: 'temperature and humidity are required' })
  }
  const heatIndex = calcHeatIndex(Number(temperature), Number(humidity))
  const riskLevel = getRiskLevel(heatIndex)
  res.json({
    success: true,
    data: {
      temperature: Number(temperature),
      humidity:    Number(humidity),
      heat_index:  heatIndex,
      risk_level:  riskLevel,
      message:     RISK_MESSAGES[riskLevel],
    },
  })
})

// POST /api/weather/refresh
router.post('/refresh', async (req, res) => {
  try {
    await processAndBroadcast()
    res.json({ success: true, message: 'All regions refreshed' })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

module.exports = router