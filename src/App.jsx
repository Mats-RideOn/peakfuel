import { useState, useEffect } from 'react'
import AthleteProfile from './components/AthleteProfile.jsx'
import PlanView from './components/PlanView.jsx'
import PlanOverview from './components/PlanOverview.jsx'

const STEPS = ['profile', 'plan', 'overview']

export default function App() {
  const [step, setStep] = useState('profile')
  const [profile, setProfile] = useState(null)
  const [plan, setPlan] = useState(null)
  const [selectedMeals, setSelectedMeals] = useState({})

  // Rehydrate from localStorage
  useEffect(() => {
    try {
      const savedProfile = JSON.parse(localStorage.getItem('athleteProfile'))
      const savedPlan = JSON.parse(localStorage.getItem('generatedPlan'))
      const savedMeals = JSON.parse(localStorage.getItem('selectedMeals'))
      if (savedProfile) setProfile(savedProfile)
      if (savedPlan) { setPlan(savedPlan); setStep('plan') }
      if (savedMeals) setSelectedMeals(savedMeals)
    } catch {}
  }, [])

  function handleProfileSave(profileData, generatedPlan) {
    setProfile(profileData)
    setPlan(generatedPlan)
    setSelectedMeals({})
    localStorage.setItem('athleteProfile', JSON.stringify(profileData))
    localStorage.setItem('generatedPlan', JSON.stringify(generatedPlan))
    localStorage.setItem('selectedMeals', JSON.stringify({}))
    localStorage.setItem('planGeneratedAt', new Date().toISOString())
    setStep('plan')
  }

  function handleMealSelect(dayDate, slotKey, meal) {
    const key = `${dayDate}_${slotKey}`
    const updated = { ...selectedMeals, [key]: meal }
    setSelectedMeals(updated)
    localStorage.setItem('selectedMeals', JSON.stringify(updated))
  }

  function handleMealDeselect(dayDate, slotKey) {
    const key = `${dayDate}_${slotKey}`
    const updated = { ...selectedMeals }
    delete updated[key]
    setSelectedMeals(updated)
    localStorage.setItem('selectedMeals', JSON.stringify(updated))
  }

  function handleReset() {
    localStorage.removeItem('athleteProfile')
    localStorage.removeItem('generatedPlan')
    localStorage.removeItem('selectedMeals')
    localStorage.removeItem('planGeneratedAt')
    setProfile(null)
    setPlan(null)
    setSelectedMeals({})
    setStep('profile')
  }

  const stepIndex = STEPS.indexOf(step)

  return (
    <div className="min-h-dvh bg-peak-bg">
      {/* Top nav */}
      <header className="sticky top-0 z-50 bg-peak-bg/95 backdrop-blur border-b border-peak-border safe-top">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => plan && setStep('plan')}
            className="flex items-center gap-2"
          >
            <span className="text-2xl font-black tracking-tight">
              <span className="text-peak-orange">Peak</span>
              <span className="text-peak-text">Fuel</span>
            </span>
          </button>

          {plan && (
            <nav className="flex items-center gap-1">
              {[
                { key: 'profile', label: 'Profile' },
                { key: 'plan', label: 'Plan' },
                { key: 'overview', label: 'Overview' },
              ].map((s, i) => (
                <button
                  key={s.key}
                  onClick={() => setStep(s.key)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    step === s.key
                      ? 'bg-peak-orange text-white'
                      : 'text-peak-text-muted hover:text-peak-text hover:bg-peak-surface'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 pb-20 safe-bottom">
        {step === 'profile' && (
          <AthleteProfile
            existingProfile={profile}
            onSave={handleProfileSave}
          />
        )}
        {step === 'plan' && plan && (
          <PlanView
            plan={plan}
            profile={profile}
            selectedMeals={selectedMeals}
            onMealSelect={handleMealSelect}
            onMealDeselect={handleMealDeselect}
            onViewOverview={() => setStep('overview')}
          />
        )}
        {step === 'overview' && plan && (
          <PlanOverview
            plan={plan}
            profile={profile}
            selectedMeals={selectedMeals}
            onReset={handleReset}
            onEditPlan={() => setStep('plan')}
          />
        )}
      </main>
    </div>
  )
}
