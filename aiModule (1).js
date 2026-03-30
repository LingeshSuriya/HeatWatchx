// aiModule.js

let prevTemp = null;

// 1. Detect temperature trend
function calculateTrend(currentTemp) {
  if (prevTemp === null) {
    prevTemp = currentTemp;
    return "stable";
  }

  let trend = "stable";

  if (currentTemp > prevTemp) trend = "increasing";
  else if (currentTemp < prevTemp) trend = "decreasing";

  prevTemp = currentTemp;
  return trend;
}

// 2. Generate smart AI message
function generateMessage(risk, trend) {
  let message = "";
  let urgency = "Normal";

  switch (risk) {
    case "Safe":
      message = "✅ Conditions are safe. Stay hydrated.";
      break;

    case "Caution":
      message = "⚠️ Moderate heat. Drink water regularly.";
      break;

    case "High Risk":
      message = "⚠️ High heat risk. Take a break and drink water.";
      urgency = "Warning";
      break;

    case "Critical":
      message = "🚨 Critical heat! Stop work immediately and move to a cool place.";
      urgency = "Emergency";
      break;

    default:
      message = "Stay safe.";
  }

  // AI-like enhancement (trend awareness)
  if (trend === "increasing" && risk !== "Safe") {
    message += " Conditions are getting worse.";
  }

  // Optional: random extra suggestion
  const tips = [
    "Drink water immediately.",
    "Move to shade.",
    "Take a short break."
  ];

  message += " " + tips[Math.floor(Math.random() * tips.length)];

  return { message, urgency };
}

// 3. MAIN AI FUNCTION
function aiAssistant(data) {
  const { temp, humidity, risk } = data;

  const trend = calculateTrend(temp);

  const { message, urgency } = generateMessage(risk, trend);

  return {
    temp,
    humidity,
    risk,
    trend,
    urgency,
    message,
    timestamp: new Date()
  };
}

module.exports = { aiAssistant };