import { useState } from 'react'
import MealCard from './MealCard.jsx'
import { calcDayTotals } from '../utils/planGenerator.js'

const PHASE_STYLES = {
  loading:    { bg: 'bg-amber-500/10',  border: 'border-amber-500/30',  text: 'text-amber-400',  badge: 'bg-amber-500/20 text-amber-300' },
  taper:      { bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   text: 'text-blue-400',   badge: 'bg-blue-500/20 text-blue-300' },
  'event-day':{ bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', badge: 'bg-orange-500/20 text-orange-300' },
  recovery:   { bg: 'bg-green-500/10',  border: 'border-green-500/30',  text: 'text-green-400',  badge: 'bg-green-500/20 text-green-300' },
}

function MacroBar({ label, value, target, color }) {
  const pct = Math.min(100, Math.round((value / target) * 100))
  const colors = {
    carbs: 'bg-amber-400',
    protein: 'bg-blue-400',
    fat: 'bg-green-400',
  }
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-peak-text-muted capitalize">{label}</span>
        <span className="text-peak-text font-medium">{value}g / {target}g</span>
      </div>
      <div className="h-1.5 bg-peak-surface-2 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colors[label] || 'bg-peak-orange'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function DayCard({ day, selectedMeals, onMealSelect, onMealDeselect, isActive, onToggle }) {
  const styles = PHASE_STYLES[day.phase]
  const totals = calcDayTotals(day, selectedMeals)
  const selectedCount = day.slots.filter(s => selectedMeals[`${day.date}_${s}`]).length
  const totalSlots = day.slots.length

  return (
    <div className={`rounded-2xl border overflow-hidden transition-all duration-200 ${styles.border} ${isActive ? styles.bg : 'bg-peak-surface'}`}>
      {/* Day header */}
      <button
        className="w-full p-4 flex items-center justify-between text-left"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{day.phaseIcon}</span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-peak-text">{day.label}</span>
              <span className={`phase-badge ${styles.badge}`}>{day.phaseLabel}</span>
            </div>
            <p className="text-peak-text-muted text-sm mt-0.5">{day.displayDate} · {day.sublabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right">
            <span className={`text-xs font-semibold ${selectedCount === totalSlots ? 'text-green-400' : 'text-peak-muted'}`}>
              {selectedCount}/{totalSlots}
            </span>
            <p className="text-peak-text-muted text-xs">meals</p>
          </div>
          <span className={`text-peak-muted transition-transform duration-200 ${isActive ? 'rotate-180' : ''}`}>▼</span>
        </div>
      </button>

      {/* Expanded content */}
      {isActive && (
        <div className="border-t border-peak-border/50">
          {/* Phase notes + hydration */}
          <div className="px-4 py-3 space-y-2">
            <div className={`flex gap-2 items-start p-3 rounded-xl ${styles.bg} border ${styles.border}`}>
              <span className="text-lg flex-shrink-0">💧</span>
              <p className="text-sm text-peak-text-muted leading-relaxed">{day.hydration}</p>
            </div>
            <div className="flex gap-2 items-start p-3 rounded-xl bg-peak-surface-2 border border-peak-border">
              <span className="text-lg flex-shrink-0">📋</span>
              <p className="text-sm text-peak-text-muted leading-relaxed">{day.notes}</p>
            </div>
          </div>

          {/* Target macros */}
          <div className="px-4 pb-3">
            <p className="section-label mb-3">Daily Targets ({day.targetMacros.calories} kcal)</p>
            <div className="space-y-2">
              <MacroBar label="carbs" value={totals.carbs} target={day.targetMacros.carbs} />
              <MacroBar label="protein" value={totals.protein} target={day.targetMacros.protein} />
              <MacroBar label="fat" value={totals.fat} target={day.targetMacros.fat} />
            </div>
            {selectedCount > 0 && (
              <p className="text-xs text-peak-text-muted mt-2">
                Selected: {totals.calories} kcal · {totals.carbs}g C · {totals.protein}g P · {totals.fat}g F
              </p>
            )}
          </div>

          {/* Meal slots */}
          <div className="px-4 pb-4 space-y-5">
            {day.slots.map(slotKey => {
              const slot = day.meals[slotKey]
              const selectedKey = `${day.date}_${slotKey}`
              const selectedMeal = selectedMeals[selectedKey]

              return (
                <div key={slotKey}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-base">{slot.icon}</span>
                    <span className="font-semibold text-peak-text text-sm">{slot.label}</span>
                    {selectedMeal && (
                      <span className="ml-auto text-xs text-green-400 font-medium">✓ Selected</span>
                    )}
                  </div>

                  {slot.options.length === 0 ? (
                    <p className="text-peak-muted text-sm italic">No matching meals for your dietary preference.</p>
                  ) : (
                    <div className="space-y-3">
                      {slot.options.map(meal => (
                        <MealCard
                          key={meal.id}
                          meal={meal}
                          isSelected={selectedMeal?.id === meal.id}
                          onSelect={m => onMealSelect(day.date, slotKey, m)}
                          onDeselect={() => onMealDeselect(day.date, slotKey)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default function PlanView({ plan, profile, selectedMeals, onMealSelect, onMealDeselect, onViewOverview }) {
  const [activeDay, setActiveDay] = useState(null)

  const phases = ['loading', 'taper', 'event-day', 'recovery']
  const phaseLabels = {
    loading: { label: 'Carb Loading', icon: '⚡', days: plan.filter(d => d.phase === 'loading').length },
    taper:   { label: 'Taper',        icon: '🎯', days: plan.filter(d => d.phase === 'taper').length },
    'event-day': { label: 'Event',    icon: '🏆', days: plan.filter(d => d.phase === 'event-day').length },
    recovery:{ label: 'Recovery',     icon: '🌿', days: plan.filter(d => d.phase === 'recovery').length },
  }

  const totalSelected = Object.keys(selectedMeals).length
  const totalSlots = plan.reduce((acc, d) => acc + d.slots.length, 0)

  return (
    <div className="animate-fade-in pt-6">
      {/* Plan header */}
      <div className="mb-6">
        <h2 className="text-2xl font-black text-peak-text">
          {profile?.name ? `${profile.name}'s` : 'Your'} Plan
        </h2>
        <p className="text-peak-text-muted mt-1">{profile?.goalEvent} · {plan.length} days</p>

        {/* Phase legend */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {phases.map(phase => {
            const p = phaseLabels[phase]
            const styles = PHASE_STYLES[phase]
            return (
              <div key={phase} className={`rounded-xl p-2.5 border ${styles.border} ${styles.bg} text-center`}>
                <div className="text-lg">{p.icon}</div>
                <div className={`text-xs font-semibold mt-0.5 ${styles.text}`}>{p.label}</div>
                <div className="text-xs text-peak-muted">{p.days}d</div>
              </div>
            )
          })}
        </div>

        {/* Progress */}
        <div className="mt-4 card">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-peak-text">Meals planned</span>
            <span className="text-sm text-peak-orange font-bold">{totalSelected} / {totalSlots}</span>
          </div>
          <div className="h-2 bg-peak-surface-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-peak-orange rounded-full transition-all duration-500"
              style={{ width: `${totalSlots > 0 ? (totalSelected / totalSlots) * 100 : 0}%` }}
            />
          </div>
          {totalSelected > 0 && (
            <button
              onClick={onViewOverview}
              className="mt-3 w-full btn-primary text-sm py-2"
            >
              View Full Plan Overview →
            </button>
          )}
        </div>
      </div>

      {/* Days */}
      <div className="space-y-3">
        {plan.map((day, i) => (
          <DayCard
            key={day.date}
            day={day}
            selectedMeals={selectedMeals}
            onMealSelect={onMealSelect}
            onMealDeselect={onMealDeselect}
            isActive={activeDay === day.date}
            onToggle={() => setActiveDay(activeDay === day.date ? null : day.date)}
          />
        ))}
      </div>

      <div className="mt-6">
        <button onClick={onViewOverview} className="btn-primary w-full">
          View Plan Overview →
        </button>
      </div>
    </div>
  )
}
