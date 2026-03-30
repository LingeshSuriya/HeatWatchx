import { useEffect, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { calcHeatIndex, getRiskLevel, RISK_META } from '../utils/heatIndex'

const SOCKET_URL   = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const MOCK_WEATHER = { temperature: 40, humidity: 72, city: 'Madurai (demo)' }

let socketInstance = null

export function useSocket() {
  const [riskLevel,     setRiskLevel]     = useState('high')
  const [weather,       setWeather]       = useState(MOCK_WEATHER)
  const [heatIndex,     setHeatIndex]     = useState(0)
  const [connected,     setConnected]     = useState(false)
  const [alertVisible,  setAlertVisible]  = useState(false)

  const processWeather = useCallback((data) => {
    const hi   = calcHeatIndex(data.temperature, data.humidity)
    const risk = getRiskLevel(hi)
    setWeather(data)
    setHeatIndex(hi)
    setRiskLevel(prev => {
      if (prev !== risk && (risk === 'high' || risk === 'critical')) {
        setAlertVisible(true)
        if ('speechSynthesis' in window) {
          const msg = new SpeechSynthesisUtterance(RISK_META[risk].message)
          msg.rate = 0.9
          window.speechSynthesis.speak(msg)
        }
        if ('vibrate' in navigator) {
  const pattern = risk === 'critical'
    ? [500, 100, 500, 100, 500, 100, 500] // 4 long pulses — critical danger
    : [300, 100, 300]                      // 2 short pulses — high risk
  navigator.vibrate(pattern)
}
      }
      return risk
    })
  }, [])

  useEffect(() => {
    processWeather(MOCK_WEATHER)
    try {
      socketInstance = io(SOCKET_URL, { reconnectionAttempts: 3, timeout: 3000 })
      socketInstance.on('connect',        () => setConnected(true))
      socketInstance.on('disconnect',     () => setConnected(false))
      socketInstance.on('weather_update', processWeather)
      socketInstance.on('risk_alert',     (d) => { setRiskLevel(d.risk_level); setAlertVisible(true) })
    } catch { /* demo mode */ }
    return () => socketInstance?.disconnect()
  }, [processWeather])

  return { riskLevel, weather, heatIndex, connected, alertVisible, setAlertVisible, meta: RISK_META[riskLevel] }
}