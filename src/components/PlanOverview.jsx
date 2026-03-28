import { calcDayTotals } from '../utils/planGenerator.js'

const PHASE_STYLES = {
  loading:    { badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',  dot: 'bg-amber-400' },
  taper:      { badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',     dot: 'bg-blue-400' },
  'event-day':{ badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30', dot: 'bg-orange-400' },
  recovery:   { badge: 'bg-green-500/20 text-green-300 border-green-500/30',  dot: 'bg-green-400' },
}

const SLOT_ICONS = {
  breakfast: '🌅',
  morningSnack: '🍎',
  lunch: '☀️',
  afternoonSnack: '🔋',
  dinner: '🌙',
  preEvent: '⚡',
  interSession: '🏃',
}

const SLOT_LABELS = {
  breakfast: 'Breakfast',
  morningSnack: 'Morning Snack',
  lunch: 'Lunch',
  afternoonSnack: 'Afternoon Snack',
  dinner: 'Dinner',
  preEvent: 'Pre-Event Snack',
  interSession: 'Between Sessions',
}

function MacroStat({ label, value, unit = 'g', color }) {
  const colors = {
    carbs: 'text-amber-400',
    protein: 'text-blue-400',
    fat: 'text-green-400',
    calories: 'text-peak-orange',
  }
  return (
    <div className="text-center">
      <div className={`text-lg font-black ${colors[label] || 'text-peak-text'}`}>
        {value}{unit}
      </div>
      <div className="text-xs text-peak-text-muted capitalize">{label}</div>
    </div>
  )
}

export default function PlanOverview({ plan, profile, selectedMeals, onReset, onEditPlan }) {
  const totalSelected = Object.keys(selectedMeals).length
  const totalSlots = plan.reduce((acc, d) => acc + d.slots.length, 0)

  // Build text summary for sharing
  function buildTextSummary() {
    let text = `🔥 PEAKFUEL NUTRITION PLAN\n`
    text += `Athlete: ${profile?.name} | ${profile?.goalEvent}\n`
    text += `Generated: ${new Date().toLocaleDateString()}\n\n`

    plan.forEach(day => {
      text += `━━━ ${day.label.toUpperCase()} (${day.displayDate}) ━━━\n`
      text += `Phase: ${day.phaseLabel}\n`
      const totals = calcDayTotals(day, selectedMeals)
      if (Object.values(totals).some(v => v > 0)) {
        text += `Macros: ${totals.carbs}g C / ${totals.protein}g P / ${totals.fat}g F / ${totals.calories} kcal\n`
      }
      day.slots.forEach(slot => {
        const key = `${day.date}_${slot}`
        const meal = selectedMeals[key]
        text += `  ${SLOT_ICONS[slot] || '•'} ${SLOT_LABELS[slot]}: ${meal ? meal.name : '(not selected)'}\n`
      })
      text += `💧 ${day.hydration}\n\n`
    })

    return text
  }

  async function handleShare() {
    const text = buildTextSummary()
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My PeakFuel Plan', text })
      } catch {}
    } else {
      await navigator.clipboard.writeText(text)
      alert('Plan copied to clipboard!')
    }
  }

  function handlePrint() {
    window.print()
  }

  const completionPct = totalSlots > 0 ? Math.round((totalSelected / totalSlots) * 100) : 0

  return (
    <div className="animate-fade-in pt-6 pb-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-black text-peak-text">Plan Overview</h2>
        <p className="text-peak-text-muted mt-1">
          {profile?.name} · {profile?.goalEvent}
        </p>

        {/* Completion card */}
        <div className="card mt-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-peak-text">Plan completion</p>
              <p className="text-peak-text-muted text-sm">{totalSelected} of {totalSlots} meals selected</p>
            </div>
            <div className={`text-3xl font-black ${completionPct === 100 ? 'text-peak-orange' : 'text-peak-text'}`}>
              {completionPct}%
            </div>
          </div>
          <div className="h-2 bg-peak-surface-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-peak-orange rounded-full transition-all duration-700"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          {completionPct < 100 && (
            <button onClick={onEditPlan} className="mt-3 btn-secondary w-full text-sm py-2">
              Complete your plan →
            </button>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-4">
          <button onClick={handleShare} className="btn-primary flex-1 text-sm py-2.5 flex items-center justify-center gap-2">
            <span>📤</span> Share Plan
          </button>
          <button onClick={handlePrint} className="btn-secondary flex-1 text-sm py-2.5 flex items-center justify-center gap-2">
            <span>🖨️</span> Print
          </button>
        </div>
      </div>

      {/* Days */}
      <div className="space-y-4">
        {plan.map(day => {
          const styles = PHASE_STYLES[day.phase]
          const totals = calcDayTotals(day, selectedMeals)
          const daySelected = day.slots.filter(s => selectedMeals[`${day.date}_${s}`]).length

          return (
            <div key={day.date} className="card overflow-hidden">
              {/* Day header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-peak-text">{day.label}</span>
                    <span className={`phase-badge border ${styles.badge}`}>{day.phaseLabel}</span>
                  </div>
                  <p className="text-peak-text-muted text-sm mt-0.5">{day.displayDate}</p>
                </div>
                <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${styles.dot}`} />
              </div>

              {/* Macro summary */}
              {daySelected > 0 && (
                <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-peak-surface-2 mb-3">
                  <MacroStat label="carbs" value={totals.carbs} />
                  <MacroStat label="protein" value={totals.protein} />
                  <MacroStat label="fat" value={totals.fat} />
                  <MacroStat label="calories" value={totals.calories} unit="kcal" />
                </div>
              )}

              {/* Meal list */}
              <div className="space-y-2">
                {day.slots.map(slot => {
                  const key = `${day.date}_${slot}`
                  const meal = selectedMeals[key]
                  return (
                    <div key={slot} className="flex items-center gap-3">
                      <span className="text-base w-6 text-center flex-shrink-0">{SLOT_ICONS[slot] || '•'}</span>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs text-peak-muted">{SLOT_LABELS[slot]}</span>
                        {meal ? (
                          <p className="text-sm font-medium text-peak-text truncate">{meal.name}</p>
                        ) : (
                          <p className="text-sm text-peak-border italic">Not selected</p>
                        )}
                      </div>
                      {meal && (
                        <span className="text-xs text-peak-muted flex-shrink-0">{meal.macros.calories} kcal</span>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Hydration tip */}
              <div className="mt-3 pt-3 border-t border-peak-border flex gap-2 items-start">
                <span className="text-sm flex-shrink-0">💧</span>
                <p className="text-xs text-peak-text-muted leading-relaxed">{day.hydration}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Reset */}
      <div className="mt-8 pt-6 border-t border-peak-border">
        <p className="text-peak-text-muted text-sm text-center mb-4">
          Want to start fresh with a new event?
        </p>
        <button
          onClick={() => {
            if (confirm('This will delete your profile and all selected meals. Continue?')) {
              onReset()
            }
          }}
          className="w-full py-3 rounded-xl border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/10 transition-all"
        >
          Reset & Start Over
        </button>
      </div>
    </div>
  )
}
