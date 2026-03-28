import { useState } from 'react'
import { generatePlan } from '../utils/planGenerator.js'

const SPORT_TYPES = [
  { value: 'endurance', label: '🏃 Endurance (marathon, triathlon...)' },
  { value: 'strength', label: '🏋️ Strength (weightlifting, powerlifting...)' },
  { value: 'team', label: '⚽ Team Sport (football, rugby, basketball...)' },
  { value: 'combat', label: '🥊 Combat Sport (boxing, MMA, judo...)' },
  { value: 'multi-event', label: '🏅 Multi-Event (decathlon, heptathlon...)' },
  { value: 'racket', label: '🎾 Racket Sport (tennis, badminton...)' },
  { value: 'cycling', label: '🚴 Cycling' },
  { value: 'swimming', label: '🏊 Swimming' },
  { value: 'other', label: '🎯 Other' },
]

const DIETARY_PREFS = [
  { value: 'omnivore', label: '🍗 Omnivore (no restrictions)' },
  { value: 'vegetarian', label: '🥗 Vegetarian' },
  { value: 'vegan', label: '🌱 Vegan' },
  { value: 'gluten-free', label: '🌾 Gluten-Free' },
  { value: 'lactose-free', label: '🥛 Lactose-Free' },
]

const today = new Date().toISOString().split('T')[0]

export default function AthleteProfile({ existingProfile, onSave }) {
  const [form, setForm] = useState({
    name: existingProfile?.name || '',
    sport: existingProfile?.sport || '',
    weight: existingProfile?.weight || '',
    goalEvent: existingProfile?.goalEvent || '',
    eventStartDate: existingProfile?.eventStartDate || '',
    eventEndDate: existingProfile?.eventEndDate || '',
    dietaryPreferences: existingProfile?.dietaryPreferences || 'omnivore',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  function set(field, value) {
    setForm(f => {
      const updated = { ...f, [field]: value }
      // Auto-fill end date when start date is set and end is empty or before start
      if (field === 'eventStartDate' && value && (!f.eventEndDate || f.eventEndDate < value)) {
        updated.eventEndDate = value
      }
      return updated
    })
    setErrors(e => ({ ...e, [field]: null }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.sport) e.sport = 'Select your sport'
    if (!form.weight || +form.weight < 30 || +form.weight > 200) e.weight = 'Enter a valid weight (30–200 kg)'
    if (!form.goalEvent.trim()) e.goalEvent = 'Describe your goal event'
    if (!form.eventStartDate) e.eventStartDate = 'Event start date required'
    if (!form.eventEndDate) e.eventEndDate = 'Event end date required'
    if (form.eventStartDate && form.eventEndDate && form.eventEndDate < form.eventStartDate) {
      e.eventEndDate = 'End date must be on or after start date'
    }
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    setTimeout(() => {
      const profileData = { ...form, weight: +form.weight }
      const plan = generatePlan(profileData)
      setLoading(false)
      onSave(profileData, plan)
    }, 600)
  }

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="py-10 text-center">
        <div className="text-6xl mb-4">⚡</div>
        <h1 className="text-3xl font-black text-peak-text mb-2">
          Fuel Your <span className="text-peak-orange">Peak</span>
        </h1>
        <p className="text-peak-text-muted text-base max-w-sm mx-auto leading-relaxed">
          Enter your details and we'll build a smart, day-by-day nutrition plan tailored to your event.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="section-label mb-2 block">Athlete Name</label>
          <input
            type="text"
            placeholder="e.g. Alex Johnson"
            value={form.name}
            onChange={e => set('name', e.target.value)}
          />
          {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
        </div>

        {/* Sport */}
        <div>
          <label className="section-label mb-2 block">Sport Type</label>
          <select value={form.sport} onChange={e => set('sport', e.target.value)}>
            <option value="">Select your sport...</option>
            {SPORT_TYPES.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {errors.sport && <p className="text-red-400 text-sm mt-1">{errors.sport}</p>}
        </div>

        {/* Weight */}
        <div>
          <label className="section-label mb-2 block">Body Weight</label>
          <div className="relative">
            <input
              type="number"
              placeholder="e.g. 72"
              value={form.weight}
              onChange={e => set('weight', e.target.value)}
              min="30" max="200" step="0.5"
              className="pr-12"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-peak-muted font-medium">kg</span>
          </div>
          {errors.weight && <p className="text-red-400 text-sm mt-1">{errors.weight}</p>}
        </div>

        {/* Goal Event */}
        <div>
          <label className="section-label mb-2 block">Goal Event</label>
          <input
            type="text"
            placeholder="e.g. 2-day heptathlon / city marathon / national judo championship"
            value={form.goalEvent}
            onChange={e => set('goalEvent', e.target.value)}
          />
          {errors.goalEvent && <p className="text-red-400 text-sm mt-1">{errors.goalEvent}</p>}
        </div>

        {/* Event dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="section-label mb-2 block">Event Start</label>
            <input
              type="date"
              value={form.eventStartDate}
              min={today}
              id="eventStartDate"
              onChange={e => set('eventStartDate', e.target.value)}
            />
            {errors.eventStartDate && <p className="text-red-400 text-sm mt-1">{errors.eventStartDate}</p>}
          </div>
          <div>
            <label className="section-label mb-2 block">Event End</label>
            <input
              type="date"
              value={form.eventEndDate}
              min={form.eventStartDate || today}
              id="eventEndDate"
              onChange={e => set('eventEndDate', e.target.value)}
            />
            {errors.eventEndDate && <p className="text-red-400 text-sm mt-1">{errors.eventEndDate}</p>}
          </div>
        </div>

        {/* Dietary preference */}
        <div>
          <label className="section-label mb-2 block">Dietary Preference</label>
          <div className="grid grid-cols-1 gap-2">
            {DIETARY_PREFS.map(pref => (
              <button
                key={pref.value}
                type="button"
                onClick={() => set('dietaryPreferences', pref.value)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 ${
                  form.dietaryPreferences === pref.value
                    ? 'border-peak-orange bg-peak-orange/10 text-peak-text'
                    : 'border-peak-border bg-peak-surface text-peak-text-muted hover:border-peak-border/80 hover:text-peak-text'
                }`}
              >
                <span className="text-lg">{pref.label.split(' ')[0]}</span>
                <span className="font-medium">{pref.label.split(' ').slice(1).join(' ')}</span>
                {form.dietaryPreferences === pref.value && (
                  <span className="ml-auto text-peak-orange">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full text-base mt-2 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Building your plan...
            </>
          ) : (
            <>Generate My Nutrition Plan →</>
          )}
        </button>
      </form>
    </div>
  )
}
