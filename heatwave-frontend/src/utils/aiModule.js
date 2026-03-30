// aiModule.js — frontend version

let prevTemp = null

// 1. Detect temperature trend
function calculateTrend(currentTemp) {
  if (prevTemp === null) {
    prevTemp = currentTemp
    return 'stable'
  }
  let trend = 'stable'
  if (currentTemp > prevTemp) trend = 'increasing'
  else if (currentTemp < prevTemp) trend = 'decreasing'
  prevTemp = currentTemp
  return trend
}

// 2. Generate smart message
function generateMessage(risk, trend) {
  const messages = {
    safe:     { message: '✅ Conditions are safe. Stay hydrated.',                          urgency: 'Normal'    },
    caution:  { message: '⚠️ Moderate heat. Drink water regularly.',                        urgency: 'Normal'    },
    high:     { message: '⚠️ High heat risk. Take a break and drink water.',                urgency: 'Warning'   },
    critical: { message: '🚨 Critical heat! Stop work immediately and move to cool place.', urgency: 'Emergency' },
  }

  const base = messages[risk] || { message: 'Stay safe.', urgency: 'Normal' }

  let message = base.message

  // Trend awareness
  if (trend === 'increasing' && risk !== 'safe') {
    message += ' Conditions are getting worse.'
  } else if (trend === 'decreasing' && risk !== 'safe') {
    message += ' Conditions are slowly improving.'
  }

  // Random tip
  const tips = ['Drink water immediately.', 'Move to shade.', 'Take a short break.']
  message += ' ' + tips[Math.floor(Math.random() * tips.length)]

  return { message, urgency: base.urgency }
}

// 3. Main function
export function aiAssistant(temp, humidity, risk) {
  const trend = calculateTrend(temp)
  const { message, urgency } = generateMessage(risk, trend)
  return { temp, humidity, risk, trend, urgency, message, timestamp: new Date() }
}
