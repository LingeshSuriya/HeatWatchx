import { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const mkIcon = (color, size = 13) => L.divIcon({
  className: '',
  html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></div>`,
  iconAnchor: [size / 2, size / 2],
})

const userIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#f97316;border:3px solid white;box-shadow:0 0 0 4px #f9731633"></div>`,
  iconAnchor: [9, 9],
})

const TYPE = {
  ac_shelter:  { label: 'AC Shelter',        color: '#16a34a' },
  medical:     { label: 'Medical',            color: '#dc2626' },
  shade:       { label: 'Tree Shade / Park',  color: '#d97706' },
  water_point: { label: 'Water Point',        color: '#2563eb' },
}

function MapRecenter({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], 15, { animate: true })
  }, [lat, lng, map])
  return null
}

const formatDist = (km) => {
  const openGoogleMaps = (spot) => {
  let url = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`
  if (userLocation) {
    url += `&origin=${userLocation.lat},${userLocation.lng}`
  }
  window.open(url, '_blank')
  } 
}

export default function Map() {
  const DEFAULT = { lat: 9.9252, lng: 78.1198 }

  const [userLocation, setUserLocation] = useState(null)
  const [spots, setSpots]               = useState([])
  const [loading, setLoading]           = useState(false)
  const [locStatus, setLocStatus]       = useState('idle')
  const [locError, setLocError]         = useState(null)
  const [dataSource, setDataSource]     = useState('db')
  const [searchRadius, setSearchRadius] = useState(5)
  const [selectedSpot, setSelectedSpot] = useState(null)

  const fetchSpots = useCallback(async (lat, lng, radius) => {
    setLoading(true)
    try {
      const res = await axios.get(`${API}/api/cool-spots`, {
        params: { lat, lng, radius }
      })
      setSpots(res.data.data || [])
      setDataSource(res.data.source || 'db')
    } catch (err) {
      console.error('Failed to fetch spots:', err)
      setSpots([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Load default DB spots on mount
  useEffect(() => {
    const loadDefault = async () => {
      setLoading(true)
      try {
        const res = await axios.get(`${API}/api/cool-spots`)
        setSpots(res.data.data || [])
        setDataSource('db')
      } catch { setSpots([]) }
      finally { setLoading(false) }
    }
    loadDefault()
  }, [])

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Geolocation not supported by your browser')
      setLocStatus('error')
      return
    }
    setLocStatus('loading')
    setLocError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setUserLocation({ lat, lng })
        setLocStatus('success')
        fetchSpots(lat, lng, searchRadius)
      },
      (err) => {
        setLocStatus('error')
        const msgs = {
          1: 'Location access denied. Allow location in browser settings.',
          2: 'Location unavailable. Try again.',
          3: 'Location request timed out.',
        }
        setLocError(msgs[err.code] || 'Could not get your location.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }

  const handleRadiusChange = (newRadius) => {
    setSearchRadius(newRadius)
    if (userLocation) fetchSpots(userLocation.lat, userLocation.lng, newRadius)
  }

  const mapCenter = userLocation
    ? [userLocation.lat, userLocation.lng]
    : [DEFAULT.lat, DEFAULT.lng]

  const sourceLabel = {
    osm:         'Live data from OpenStreetMap',
    db:          'Madurai default spots',
    db_fallback: 'Madurai default spots (no OSM results)',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── LOCATION BAR ── */}
      <div className="card" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            {locStatus === 'idle' && (
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>
                Share your location to see real nearby spots for your city.
              </div>
            )}
            {locStatus === 'loading' && (
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>Getting your location...</div>
            )}
            {locStatus === 'success' && (
              <div>
                <div style={{ fontSize: 13, color: 'var(--safe)', marginBottom: 2 }}>
                  Location found · {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                  {sourceLabel[dataSource]} · {spots.length} spot{spots.length !== 1 ? 's' : ''} found
                </div>
              </div>
            )}
            {locStatus === 'error' && (
              <div style={{ fontSize: 13, color: 'var(--critical)' }}>{locError}</div>
            )}
          </div>

          {/* Radius selector — only visible after location shared */}
          {locStatus === 'success' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
              <span>Radius</span>
              {[2, 5, 10].map(r => (
                <button
                  key={r}
                  onClick={() => handleRadiusChange(r)}
                  style={{
                    padding: '4px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                    border: `1px solid ${searchRadius === r ? 'var(--accent)' : 'var(--border)'}`,
                    background: searchRadius === r ? 'var(--accent-dim)' : 'transparent',
                    color: searchRadius === r ? 'var(--accent)' : 'var(--text2)',
                    fontWeight: searchRadius === r ? 600 : 400,
                  }}
                >{r}km</button>
              ))}
            </div>
          )}

          <button
            onClick={getUserLocation}
            disabled={locStatus === 'loading'}
            style={{
              padding: '10px 20px', borderRadius: 10,
              border: '1.5px solid var(--accent)',
              background: locStatus === 'success' ? 'var(--accent)' : 'transparent',
              color: locStatus === 'success' ? '#fff' : 'var(--accent)',
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: 14, fontWeight: 700, letterSpacing: 0.5,
              cursor: locStatus === 'loading' ? 'not-allowed' : 'pointer',
              opacity: locStatus === 'loading' ? 0.6 : 1,
              transition: 'all 0.2s', flexShrink: 0,
              display: 'flex', alignItems: 'center', gap: 8,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            {locStatus === 'loading' ? 'Locating...'
              : locStatus === 'success' ? 'Location shared'
              : 'Share my location'}
          </button>
        </div>
      </div>

      {/* ── LEGEND ── */}
      <div className="card" style={{ padding: '12px 20px' }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Legend</div>
          {Object.entries(TYPE).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: v.color, border: '1.5px solid white' }} />
              {v.label}
            </div>
          ))}
          {userLocation && (
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#f97316', border: '2px solid white', boxShadow: '0 0 0 3px #f9731633' }} />
              You are here
            </div>
          )}
        </div>
      </div>

      {/* ── MAP + LIST ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 16, alignItems: 'start' }}>

        {/* Map */}
        <div className="map-wrap fade-up">
          <MapContainer center={mapCenter} zoom={14} style={{ height: '100%', width: '100%' }} zoomControl>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {userLocation && <MapRecenter lat={userLocation.lat} lng={userLocation.lng} />}

            {userLocation && (
              <>
                <Circle
                  center={[userLocation.lat, userLocation.lng]}
                  radius={searchRadius * 1000}
                  pathOptions={{ color: '#f97316', fillColor: '#f97316', fillOpacity: 0.06, weight: 1, dashArray: '4 4' }}
                />
                <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                  <Popup><strong>You are here</strong><br/>{userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}</Popup>
                </Marker>
              </>
            )}

            {spots.map(spot => (
              <Marker
                key={spot.id}
                position={[spot.lat, spot.lng]}
                icon={mkIcon(TYPE[spot.type]?.color || '#888', selectedSpot?.id === spot.id ? 17 : 13)}
                eventHandlers={{ click: () => setSelectedSpot(spot) }}
              >
                <Popup>
                  <strong>{spot.name}</strong><br/>
                  {TYPE[spot.type]?.label}
                  {spot.distance_km !== undefined && (
                    <><br/><span style={{ color: '#16a34a', fontWeight: 600 }}>{formatDist(spot.distance_km)}</span></>
                  )}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Spot list */}
        <div className="card fade-up" style={{ padding: 16 }}>
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div className="section-title">
              {userLocation ? `Nearby (${spots.length})` : `Default spots (${spots.length})`}
            </div>
            {loading && <span style={{ fontSize: 11, color: 'var(--text3)' }}>Loading...</span>}
          </div>

          {/* Empty state */}
          {!loading && spots.length === 0 && userLocation && (
            <div style={{ textAlign: 'center', padding: '20px 12px' }}>
              <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 12, lineHeight: 1.6 }}>
                No spots found within {searchRadius}km of your location.
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>
                Try a larger search radius:
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                {[10, 15, 20].map(r => (
                  <button
                    key={r}
                    onClick={() => handleRadiusChange(r)}
                    style={{
                      padding: '6px 14px', borderRadius: 8, fontSize: 12, cursor: 'pointer',
                      border: '1px solid var(--accent)', color: 'var(--accent)',
                      background: 'var(--accent-dim)', fontWeight: 600,
                    }}
                  >Try {r}km</button>
                ))}
              </div>
            </div>
          )}

          {/* Spot list items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {spots.map((spot, i) => {
              const isSelected = selectedSpot?.id === spot.id
              const color = TYPE[spot.type]?.color || '#888'
              return (
                <div
                  key={spot.id}
                  onClick={() => setSelectedSpot(isSelected ? null : spot)}
                  style={{
                    display: 'flex', gap: 10, alignItems: 'flex-start',
                    padding: '11px 12px',
                    background: isSelected ? color + '18' : 'var(--surface2)',
                    border: `1px solid ${isSelected ? color + '88' : 'var(--border)'}`,
                    borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  {spot.distance_km !== undefined ? (
                    <div style={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                      background: i === 0 ? color : 'var(--surface3)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                      color: i === 0 ? '#fff' : 'var(--text2)', marginTop: 1,
                    }}>{i + 1}</div>
                  ) : (
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%', background: color,
                      border: '2px solid white', flexShrink: 0, marginTop: 3,
                    }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {spot.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                      {TYPE[spot.type]?.label}{spot.address ? ` · ${spot.address}` : ''}
                    </div>
                    {spot.distance_km !== undefined && (
                      <div style={{ fontSize: 12, color, fontWeight: 600, marginTop: 3 }}>
                        {formatDist(spot.distance_km)}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Source badge */}
          {spots.length > 0 && (
            <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>
              {dataSource === 'osm'
                ? 'Real-time data from OpenStreetMap'
                : 'Seeded Madurai spots'}
            </div>
          )}
        </div>
      </div>
      {/* ── ROUTE PANEL — shows when a spot is selected ── */}
{selectedSpot && (
  <div className="card fade-up" style={{ padding: 16 }}>

    {/* Header row */}
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{selectedSpot.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
          {TYPE[selectedSpot.type]?.label}
          {selectedSpot.distance_km !== undefined && ` · ${formatDist(selectedSpot.distance_km)}`}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        {/* Open in Google Maps button */}
        <button
          onClick={() => openGoogleMaps(selectedSpot)}
          style={{
            padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700,
            background: '#1a73e8', color: '#fff', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          🗺️ Open in Google Maps
        </button>

        {/* Close button */}
        <button
          onClick={() => setSelectedSpot(null)}
          style={{
            padding: '8px 12px', borderRadius: 8, fontSize: 13,
            background: 'var(--surface2)', color: 'var(--text2)',
            border: '1px solid var(--border)', cursor: 'pointer',
          }}
        >
          ✕ Close
        </button>
      </div>
    </div>

    {/* Embedded route map */}
    {userLocation ? (
      <iframe
        title="route-map"
        width="100%"
        height="350"
        style={{ border: 'none', borderRadius: 10 }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps/embed/v1/directions?key=AIzaSyB-placeholder&origin=${userLocation.lat},${userLocation.lng}&destination=${selectedSpot.lat},${selectedSpot.lng}&mode=walking`}
      />
    ) : (
      /* No user location — show a simple pin map instead */
      <iframe
        title="spot-map"
        width="100%"
        height="350"
        style={{ border: 'none', borderRadius: 10 }}
        loading="lazy"
        src={`https://maps.google.com/maps?q=${selectedSpot.lat},${selectedSpot.lng}&z=16&output=embed`}
      />
    )}

    {!userLocation && (
      <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text3)', textAlign: 'center' }}>
        Share your location above to see turn-by-turn directions
      </div>
    )}
  </div>
)}
    </div>
  )
}