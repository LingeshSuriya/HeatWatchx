/**
 * regionService.js
 *
 * Responsibility: manage the mapping of region → users → weather → risk
 *
 * A "region" is determined by reverse-geocoding a user's lat/lng into a
 * city name.  For simplicity (and to avoid a paid geocoding API) we use a
 * bounding-box lookup against a small table of known Tamil Nadu cities.
 * You can extend REGIONS_TABLE to cover more areas.
 *
 * Data model held in memory:
 *
 *  regionMap  Map<regionKey, RegionEntry>
 *
 *  RegionEntry {
 *    key        : string          // e.g. "madurai"
 *    label      : string          // e.g. "Madurai"
 *    lat        : number          // representative coords for API call
 *    lng        : number
 *    userIds    : Set<uuid>       // which users belong here
 *    weather    : WeatherData | null
 *    risk       : RiskLevel | null
 *    updatedAt  : Date | null
 *  }
 */

require('dotenv').config()
const pool = require('../../config/db')
const { calcHeatIndex, getRiskLevel, RISK_MESSAGES } = require('./heatIndex')
const axios = require('axios')

const API_KEY = process.env.WEATHER_API_KEY

// ─── REGION BOUNDING BOXES ────────────────────────────────────────────────────
// Each entry: [minLat, maxLat, minLng, maxLng, key, label, repLat, repLng]
const REGIONS_TABLE = [
  [9.80, 10.05, 77.90, 78.35, 'madurai',   'Madurai',   9.9252,  78.1198],
  [13.00, 13.20, 80.15, 80.35, 'chennai',  'Chennai',   13.0827, 80.2707],
  [10.90, 11.10, 76.90, 77.10, 'coimbatore','Coimbatore',11.0168, 76.9558],
  [8.70,  8.85,  77.40, 77.60, 'tirunelveli','Tirunelveli',8.7139, 77.7567],
  [10.75, 10.90, 79.60, 79.80, 'thanjavur','Thanjavur', 10.7870, 79.1378],
  [11.60, 11.75, 78.10, 78.30, 'salem',    'Salem',     11.6643, 78.1460],
  [9.90,  10.10, 78.05, 78.25, 'dindigul', 'Dindigul',  10.3673, 77.9803],
]

const DEFAULT_REGION = {
  key: 'madurai', label: 'Madurai',
  lat: 9.9252,    lng:  78.1198,
}

/** Returns region key+label+coords for a given lat/lng */
function resolveRegion(lat, lng) {
  for (const [minLat, maxLat, minLng, maxLng, key, label, repLat, repLng] of REGIONS_TABLE) {
    if (lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng) {
      return { key, label, lat: repLat, lng: repLng }
    }
  }
  return DEFAULT_REGION
}

// ─── IN-MEMORY REGION MAP ─────────────────────────────────────────────────────
/** @type {Map<string, object>} */
const regionMap = new Map()

function getOrCreateRegion(key, label, lat, lng) {
  if (!regionMap.has(key)) {
    regionMap.set(key, {
      key, label, lat, lng,
      userIds:   new Set(),
      weather:   null,
      risk:      null,
      updatedAt: null,
    })
  }
  return regionMap.get(key)
}

// ─── LOAD USERS FROM DB ───────────────────────────────────────────────────────
/**
 * Called on server start and after any user location update.
 * Reads all users with coordinates and assigns them to regions.
 */
async function loadUsersIntoRegions() {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, lat, lng FROM users WHERE lat IS NOT NULL AND lng IS NOT NULL'
    )

    // Clear existing user assignments (not the weather data)
    regionMap.forEach(r => r.userIds.clear())

    for (const user of rows) {
      const region = resolveRegion(user.lat, user.lng)
      const entry  = getOrCreateRegion(region.key, region.label, region.lat, region.lng)
      entry.userIds.add(user.id)
    }

    console.log(`[Region] Loaded ${rows.length} users into ${regionMap.size} region(s):`)
    regionMap.forEach(r => {
      console.log(`  ${r.label}: ${r.userIds.size} user(s)`)
    })
  } catch (err) {
    console.warn('[Region] Could not load users:', err.message)
  }
}

// ─── WEATHER FETCH PER REGION ─────────────────────────────────────────────────
const MOCK_BY_REGION = {
  madurai:    { temperature: 40, humidity: 72 },
  chennai:    { temperature: 38, humidity: 80 },
  coimbatore: { temperature: 35, humidity: 65 },
  tirunelveli:{ temperature: 39, humidity: 70 },
  thanjavur:  { temperature: 37, humidity: 75 },
  salem:      { temperature: 36, humidity: 68 },
  dindigul:   { temperature: 38, humidity: 71 },
}

async function fetchWeatherForRegion(region) {
  const mock = MOCK_BY_REGION[region.key] || { temperature: 38, humidity: 70 }

  if (!API_KEY || API_KEY === 'your_openweathermap_api_key') {
    return { ...mock, city: `${region.label} (demo)` }
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather` +
      `?lat=${region.lat}&lon=${region.lng}&appid=${API_KEY}&units=metric`
    const { data } = await axios.get(url, { timeout: 8000 })
    return {
      temperature: Math.round(data.main.temp * 10) / 10,
      humidity:    data.main.humidity,
      city:        data.name,
    }
  } catch (err) {
    console.warn(`[Region] Weather API error for ${region.label}:`, err.message)
    return { ...mock, city: `${region.label} (demo)` }
  }
}

// ─── POLL ALL ACTIVE REGIONS ──────────────────────────────────────────────────
/**
 * Called by weatherService every interval.
 * Only fetches weather for regions that have at least one user.
 * Returns array of { region, payload } for broadcasting.
 */
async function pollAllRegions() {
  const results = []

  for (const [key, region] of regionMap.entries()) {
    if (region.userIds.size === 0) continue  // skip empty regions

    const weather   = await fetchWeatherForRegion(region)
    const heatIndex = calcHeatIndex(Number(weather.temperature), Number(weather.humidity))
    const riskLevel = getRiskLevel(heatIndex)

    // Update in-memory state
    region.weather   = weather
    region.risk      = riskLevel
    region.updatedAt = new Date()

    const payload = {
      region_key:  key,
      region_label: region.label,
      temperature: weather.temperature,
      humidity:    weather.humidity,
      heat_index:  heatIndex,
      risk_level:  riskLevel,
      message:     RISK_MESSAGES[riskLevel],
      city:        weather.city,
      user_count:  region.userIds.size,
      timestamp:   new Date().toISOString(),
    }

    results.push({ region, payload })

    console.log(
      `[Region] ${region.label} (${region.userIds.size} users) — ` +
      `${weather.temperature}°C, ${weather.humidity}% RH → ` +
      `HI ${heatIndex}°C → ${riskLevel.toUpperCase()}`
    )
  }

  return results
}

// ─── GETTERS ──────────────────────────────────────────────────────────────────
function getAllRegions() {
  return Array.from(regionMap.values()).map(r => ({
    key:        r.key,
    label:      r.label,
    user_count: r.userIds.size,
    weather:    r.weather,
    risk:       r.risk,
    updated_at: r.updatedAt,
  }))
}

function getRegionForUser(lat, lng) {
  return resolveRegion(lat, lng)
}

function getRegionByKey(key) {
  return regionMap.get(key) || null
}

module.exports = {
  loadUsersIntoRegions,
  pollAllRegions,
  getAllRegions,
  getRegionForUser,
  getRegionByKey,
  resolveRegion,
}