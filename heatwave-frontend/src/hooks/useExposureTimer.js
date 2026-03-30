import { useEffect, useState, useRef } from 'react'

export function useExposureTimer(riskLevel) {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const ref = useRef(null)
  const dangerous = riskLevel === 'high' || riskLevel === 'critical'

  useEffect(() => {
    if (dangerous && !running) setRunning(true)
    if (!dangerous && running)  setRunning(false)
  }, [dangerous, running])

  useEffect(() => {
    if (running) ref.current = setInterval(() => setSeconds(s => s + 1), 1000)
    else clearInterval(ref.current)
    return () => clearInterval(ref.current)
  }, [running])

  const formatted = () => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`
    if (m > 0) return `${m}m ${String(s).padStart(2,'0')}s`
    return `${s}s`
  }

  const warningAt  = riskLevel === 'critical' ? 10 : 30
  const minutesIn  = Math.floor(seconds / 60)
  const overLimit = minutesIn >= warningAt

// Vibrate when exposure limit is first crossed
const overLimitRef = useRef(false)
useEffect(() => {
  if (overLimit && !overLimitRef.current) {
    if ('vibrate' in navigator) {
      navigator.vibrate([400, 100, 400, 100, 600]) // strong 3-pulse for exposure warning
    }
    overLimitRef.current = true
  }
  if (!overLimit) overLimitRef.current = false
}, [overLimit])

  return { seconds, formatted, running, overLimit, warningAt, reset: () => { setSeconds(0); setRunning(false) } }
}