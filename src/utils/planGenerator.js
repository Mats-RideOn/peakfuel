import { pickMeals } from '../data/meals.js'

// ─────────────────────────────────────────────────────────────
// Date helpers
// ─────────────────────────────────────────────────────────────
function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function formatDate(date) {
  return date.toISOString().split('T')[0]
}

function formatDisplayDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

// ─────────────────────────────────────────────────────────────
// Nutrition targets per phase (per kg body weight)
// ─────────────────────────────────────────────────────────────
const PHASE_TARGETS = {
  loading: {
    carbsPerKg: 9,
    proteinPerKg: 1.6,
    fatPerKg: 1.2,
    label: 'Carb Loading',
    color: 'amber',
    icon: '⚡',
    hydration: 'Drink 35–40ml/kg body weight. Add electrolytes after training. Urine should be pale yellow.',
    notes: 'Focus on carb-rich meals. Eat regularly every 3–4 hours. Include starchy foods at every meal.',
  },
  taper: {
    carbsPerKg: 7,
    proteinPerKg: 1.4,
    fatPerKg: 1.0,
    label: 'Taper Phase',
    color: 'blue',
    icon: '🎯',
    hydration: 'Increase fluid intake to 40ml/kg. Avoid alcohol. Start your day with 500ml water.',
    notes: 'Reduce fiber: no raw veg, legumes, or whole grains. Stick to white rice, pasta, bread, potatoes.',
  },
  'event-day': {
    carbsPerKg: 8,
    proteinPerKg: 1.5,
    fatPerKg: 0.8,
    label: 'Event Day',
    color: 'orange',
    icon: '🏆',
    hydration: 'Pre-event: 500ml 2h before. Sip 150–200ml every 15–20 min during. Replace electrolytes.',
    notes: 'Eat breakfast 2–3h before. Low fat, low fiber, high carb. Stick to familiar foods only.',
  },
  recovery: {
    carbsPerKg: 5,
    proteinPerKg: 1.8,
    fatPerKg: 1.2,
    label: 'Recovery',
    color: 'green',
    icon: '🌿',
    hydration: 'Rehydrate with 1.5× fluid lost (weigh yourself). Include sodium-rich foods. Avoid alcohol 24h.',
    notes: 'Prioritise protein at every meal. Include omega-3 sources, berries, leafy greens, and turmeric.',
  },
}

// ─────────────────────────────────────────────────────────────
// Meal slots per phase
// ─────────────────────────────────────────────────────────────
const SLOTS_BY_PHASE = {
  loading: ['breakfast', 'morningSnack', 'lunch', 'afternoonSnack', 'dinner'],
  taper: ['breakfast', 'morningSnack', 'lunch', 'afternoonSnack', 'dinner'],
  'event-day': ['breakfast', 'preEvent', 'lunch', 'interSession', 'dinner'],
  recovery: ['breakfast', 'morningSnack', 'lunch', 'afternoonSnack', 'dinner'],
}

const SLOT_META = {
  breakfast:     { label: 'Breakfast',           icon: '🌅', category: 'breakfast' },
  morningSnack:  { label: 'Morning Snack',        icon: '🍎', category: 'snack' },
  lunch:         { label: 'Lunch',                icon: '☀️', category: 'lunch' },
  afternoonSnack:{ label: 'Afternoon Snack',      icon: '🔋', category: 'snack' },
  dinner:        { label: 'Dinner',               icon: '🌙', category: 'dinner' },
  preEvent:      { label: 'Pre-Event Snack',      icon: '⚡', category: 'event-snack' },
  interSession:  { label: 'Between Sessions',     icon: '🏃', category: 'event-snack' },
}

// ─────────────────────────────────────────────────────────────
// Main plan generator
// ─────────────────────────────────────────────────────────────
export function generatePlan(profile) {
  const { weight, eventStartDate, eventEndDate, dietaryPreferences } = profile

  const eventStart = new Date(eventStartDate + 'T12:00:00')
  const eventEnd = new Date(eventEndDate + 'T12:00:00')

  // How many event days?
  const msPerDay = 24 * 60 * 60 * 1000
  const eventDayCount = Math.round((eventEnd - eventStart) / msPerDay) + 1

  const dietaryPrefs = dietaryPreferences ? [dietaryPreferences] : []
  const days = []

  // Loading phase: days -7 to -4
  for (let i = -7; i <= -4; i++) {
    const date = addDays(eventStart, i)
    days.push(buildDay({
      date: formatDate(date),
      phase: 'loading',
      dayOffset: i,
      weight,
      dietaryPrefs,
      label: `${Math.abs(i)} days to go`,
      sublabel: 'Carb Loading Phase',
    }))
  }

  // Taper phase: days -3 to -1
  for (let i = -3; i <= -1; i++) {
    const date = addDays(eventStart, i)
    days.push(buildDay({
      date: formatDate(date),
      phase: 'taper',
      dayOffset: i,
      weight,
      dietaryPrefs,
      label: i === -1 ? 'Eve of Event' : `${Math.abs(i)} days to go`,
      sublabel: 'Taper Phase',
    }))
  }

  // Event days
  for (let i = 0; i < eventDayCount; i++) {
    const date = addDays(eventStart, i)
    days.push(buildDay({
      date: formatDate(date),
      phase: 'event-day',
      dayOffset: i,
      weight,
      dietaryPrefs,
      label: eventDayCount > 1 ? `Event Day ${i + 1}` : 'Event Day',
      sublabel: profile.goalEvent || 'Competition Day',
    }))
  }

  // Recovery days: 2 days after event
  for (let i = 1; i <= 2; i++) {
    const date = addDays(eventEnd, i)
    days.push(buildDay({
      date: formatDate(date),
      phase: 'recovery',
      dayOffset: i,
      weight,
      dietaryPrefs,
      label: `Recovery Day ${i}`,
      sublabel: 'Rest & Rebuild',
    }))
  }

  return days
}

function buildDay({ date, phase, weight, dietaryPrefs, label, sublabel }) {
  const targets = PHASE_TARGETS[phase]
  const slots = SLOTS_BY_PHASE[phase]

  const targetMacros = {
    carbs: Math.round(weight * targets.carbsPerKg),
    protein: Math.round(weight * targets.proteinPerKg),
    fat: Math.round(weight * targets.fatPerKg),
    calories: Math.round(weight * targets.carbsPerKg * 4 + weight * targets.proteinPerKg * 4 + weight * targets.fatPerKg * 9),
  }

  const meals = {}
  slots.forEach(slot => {
    const meta = SLOT_META[slot]
    meals[slot] = {
      slotKey: slot,
      label: meta.label,
      icon: meta.icon,
      options: pickMeals({ phase, category: meta.category, dietaryPrefs, count: 3 }),
    }
  })

  return {
    date,
    displayDate: formatDisplayDate(date),
    phase,
    label,
    sublabel,
    phaseLabel: targets.label,
    phaseColor: targets.color,
    phaseIcon: targets.icon,
    targetMacros,
    hydration: targets.hydration,
    notes: targets.notes,
    slots,
    meals,
  }
}

// ─────────────────────────────────────────────────────────────
// Selected meals total macros for a day
// ─────────────────────────────────────────────────────────────
export function calcDayTotals(dayPlan, selectedMeals) {
  const totals = { carbs: 0, protein: 0, fat: 0, calories: 0 }
  dayPlan.slots.forEach(slot => {
    const key = `${dayPlan.date}_${slot}`
    const meal = selectedMeals[key]
    if (meal) {
      totals.carbs += meal.macros.carbs
      totals.protein += meal.macros.protein
      totals.fat += meal.macros.fat
      totals.calories += meal.macros.calories
    }
  })
  return totals
}

export { PHASE_TARGETS, SLOT_META }
