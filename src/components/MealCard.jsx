export default function MealCard({ meal, isSelected, onSelect, onDeselect, compact = false }) {
  const macroColor = {
    carbs: 'text-amber-400 bg-amber-400/10',
    protein: 'text-blue-400 bg-blue-400/10',
    fat: 'text-green-400 bg-green-400/10',
    calories: 'text-peak-muted bg-peak-surface-2',
  }

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        isSelected
          ? 'border-peak-orange bg-peak-orange/5 shadow-lg shadow-peak-orange/10'
          : 'border-peak-border bg-peak-surface hover:border-peak-border/60'
      }`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h4 className={`font-semibold leading-snug ${isSelected ? 'text-peak-orange' : 'text-peak-text'}`}>
              {meal.name}
            </h4>
            <p className="text-peak-text-muted text-xs mt-0.5">
              {meal.prepTime === 0 ? 'No prep' : `${meal.prepTime} min prep`}
            </p>
          </div>
          {isSelected && (
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-peak-orange flex items-center justify-center text-white text-xs font-bold">✓</span>
          )}
        </div>

        {/* Ingredients */}
        {!compact && (
          <p className="text-peak-text-muted text-sm mb-3 leading-relaxed">
            {meal.ingredients.join(', ')}
          </p>
        )}

        {/* Macros */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`macro-pill ${macroColor.carbs}`}>
            <span className="font-semibold">{meal.macros.carbs}g</span> carbs
          </span>
          <span className={`macro-pill ${macroColor.protein}`}>
            <span className="font-semibold">{meal.macros.protein}g</span> protein
          </span>
          <span className={`macro-pill ${macroColor.fat}`}>
            <span className="font-semibold">{meal.macros.fat}g</span> fat
          </span>
          <span className={`macro-pill ${macroColor.calories}`}>
            {meal.macros.calories} kcal
          </span>
        </div>

        {/* Reason */}
        {!compact && (
          <p className="text-peak-text-muted text-xs italic leading-relaxed border-t border-peak-border pt-2.5">
            💡 {meal.reason}
          </p>
        )}
      </div>

      {/* Action */}
      <div className="px-4 pb-4">
        {isSelected ? (
          <button
            onClick={onDeselect}
            className="w-full py-2 rounded-xl border border-peak-orange/40 text-peak-orange text-sm font-medium hover:bg-peak-orange/10 transition-all"
          >
            Remove selection
          </button>
        ) : (
          <button
            onClick={() => onSelect(meal)}
            className="w-full py-2 rounded-xl bg-peak-orange/10 border border-peak-orange/30 text-peak-orange text-sm font-semibold hover:bg-peak-orange hover:text-white transition-all"
          >
            Select this meal
          </button>
        )}
      </div>
    </div>
  )
}
