export interface CleanerCategory {
  id: string
  label: string
  oxidizing: boolean
  acidic: boolean
  phRange?: [number, number]
  examples: string[]
  source: 'cfr' | 'internal'
}

export const CleanerCatalog: CleanerCategory[] = [
  { id: 'bleach_hypochlorite', label: 'Bleach / hypochlorite', oxidizing: true, acidic: false, examples: ['bleach', 'sodium hypochlorite'], source: 'cfr' },
  { id: 'chlorine', label: 'Chlorine-based', oxidizing: true, acidic: false, examples: ['chlorine'], source: 'cfr' },
  { id: 'iodine', label: 'Iodine-based', oxidizing: true, acidic: false, examples: ['iodine'], source: 'cfr' },
  { id: 'peroxide', label: 'Peroxide-based', oxidizing: true, acidic: false, examples: ['hydrogen peroxide'], source: 'cfr' },
  { id: 'acid_descaler', label: 'Acid-based descaler', oxidizing: false, acidic: true, examples: ['acid descaler'], source: 'internal' },
  { id: 'neutral_enzymatic', label: 'Neutral enzymatic / surfactant cleaner', oxidizing: false, acidic: false, phRange: [6, 8], examples: ['neutral enzymatic cleaner'], source: 'internal' },
  { id: 'other', label: 'Other — enter pH', oxidizing: false, acidic: false, examples: ['other cleaner'], source: 'internal' }
]

export function validateCleaner(categoryId: string, ph?: number) {
  const category = CleanerCatalog.find((item) => item.id === categoryId)
  if (!category) return { ok: false, message: 'Select a line cleaner category.' }
  if (typeof ph !== 'number') {
    return category.id === 'neutral_enzymatic'
      ? { ok: true, message: 'Neutral cleaner category selected.' }
      : { ok: false, message: 'Enter the cleaner pH.' }
  }
  const outsideFederalRange = ph < 6 || ph > 8
  if (outsideFederalRange && (category.oxidizing || category.acidic)) {
    return { ok: false, message: 'Oxidizing or acidic cleaner outside the permitted pH range is blocked.' }
  }
  if (outsideFederalRange) {
    return { ok: false, message: 'The line cleaner pH must be between 6 and 8.' }
  }
  return { ok: true, message: 'Line cleaner pH is within the stated range.' }
}
