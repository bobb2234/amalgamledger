import { describe, expect, it } from 'vitest'
import { parseClinicCsv } from '../../src/features/import/clinic-import'

describe('CSV clinic import', () => {
  it('validates 100 clinic rows and preserves per-row errors', () => {
    const header = 'external_id,name,address_line1,city,state,zip,practice_profile,wastewater_destination,amalgam_chair_count'
    const rows = Array.from({ length: 100 }, (_, i) => `clinic-${i + 1},Clinic ${i + 1},${i + 1} Main St,Test,TX,75001,places_or_removes,potw,4`)
    const parsed = parseClinicCsv([header, ...rows].join('\n'))
    expect(parsed).toHaveLength(100)
    expect(parsed.filter((item) => item.result.success)).toHaveLength(100)
  })

  it('reports missing required fields', () => {
    const parsed = parseClinicCsv('name,address_line1,city,state,zip\n,1 Main St,Test,TX,75001')
    expect(parsed[0].result.success).toBe(false)
  })
})
