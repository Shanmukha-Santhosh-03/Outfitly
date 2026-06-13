exports.normalizeIntent = (intent) => {

  const safeIntent = {}

  // 🔹 Map from context (NOT global_context)
  safeIntent.occasion = intent.context?.occasion ?? null
  safeIntent.mood = intent.context?.mood ?? null
  safeIntent.weather = intent.context?.weather ?? null
  safeIntent.formality = intent.context?.formality ?? null
  safeIntent.setting = intent.context?.setting ?? null

  // 🔹 Map preferences directly
  safeIntent.preferences = intent.preferences ?? {}

  const categories = ["top", "bottom", "layer", "footwear"]

  categories.forEach((category) => {

    if (!safeIntent.preferences[category]) {
      safeIntent.preferences[category] = {}
    }

    const pref = safeIntent.preferences[category]

    if (!pref.include) pref.include = {}
    if (!pref.exclude) pref.exclude = {}

    pref.include.type = Array.isArray(pref.include.type)
      ? pref.include.type
      : null

    pref.include.color = Array.isArray(pref.include.color)
      ? pref.include.color
      : null

    pref.exclude.type = Array.isArray(pref.exclude.type)
      ? pref.exclude.type
      : null

    pref.exclude.color = Array.isArray(pref.exclude.color)
      ? pref.exclude.color
      : null
  })

  return safeIntent
}