export function calcHeatIndex(tempC, humidity) {
  const T = Number(tempC)
  const H = Number(humidity)
  if (T < 27 || H < 40) return T
  const HI =
    -8.78469 +
    1.61139  * T +
    2.33855  * H +
    -0.14611 * T * H +
    -0.01230 * T * T +
    -0.01642 * H * H +
    0.00221  * T * T * H +
    0.00723  * T * H * H +
    -0.00035 * T * T * H * H
  return Math.round(HI * 10) / 10
}

export function timeMultiplier() {
  const hour = new Date().getHours()
  if (hour >= 12 && hour <= 15) return 1.15
  if (hour >= 10 && hour <= 17) return 1.08
  return 1.0
}

export function getRiskLevel(heatIndex) {
  const adjusted = heatIndex * timeMultiplier()
  if (adjusted < 32) return 'safe'
  if (adjusted < 40) return 'caution'
  if (adjusted < 54) return 'high'
  return 'critical'
}

export const RISK_META = {
  safe: {
    label: 'Safe', color: '#16a34a', bg: '#dcfce7', dim: '#16a34a22',
    message: 'Conditions are safe. Stay hydrated.',
    actions: ['Drink water every 30 min', 'Wear light clothing', 'Apply sunscreen'],
  },
  caution: {
    label: 'Caution', color: '#d97706', bg: '#fef3c7', dim: '#d9770622',
    message: 'Heat building up. Take precautions.',
    actions: ['Drink 250ml water now', 'Rest 10 min per hour', 'Avoid direct sun when possible'],
  },
  high: {
    label: 'High Risk', color: '#ea580c', bg: '#ffedd5', dim: '#ea580c22',
    message: 'Dangerous heat. Take a break now.',
    actions: ['Stop work immediately', 'Move to shade or AC', 'Drink 500ml water', 'Cool neck and wrists'],
  },
  critical: {
    label: 'Critical', color: '#dc2626', bg: '#fee2e2', dim: '#dc262622',
    message: 'Extreme danger. Risk of heatstroke.',
    actions: ['STOP all activity NOW', 'Go to cooling shelter immediately', 'Call supervisor', 'Drink water slowly'],
  },
}