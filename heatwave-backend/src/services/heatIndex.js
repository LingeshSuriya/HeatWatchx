function calcHeatIndex(tempC, humidity) {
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

function timeMultiplier() {
  const hour = new Date().getHours()
  if (hour >= 12 && hour <= 15) return 1.15
  if (hour >= 10 && hour <= 17) return 1.08
  return 1.0
}

function getRiskLevel(heatIndex) {
  const adjusted = heatIndex * timeMultiplier()
  if (adjusted < 32) return 'safe'
  if (adjusted < 40) return 'caution'
  if (adjusted < 54) return 'high'
  return 'critical'
}

const RISK_MESSAGES = {
  safe:     'Conditions are safe. Stay hydrated.',
  caution:  'Heat building up. Take precautions.',
  high:     'Dangerous heat. Take a break now.',
  critical: 'Extreme danger. Risk of heatstroke.',
}

module.exports = { calcHeatIndex, getRiskLevel, RISK_MESSAGES }