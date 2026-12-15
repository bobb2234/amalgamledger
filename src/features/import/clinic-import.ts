import { z } from 'zod'
import Papa from 'papaparse'

export const ClinicImportRowSchema = z.object({
  external_id: z.string().trim().optional(),
  name: z.string().trim().min(1),
  address_line1: z.string().trim().min(1),
  address_line2: z.string().trim().optional(),
  city: z.string().trim().min(1),
  state: z.string().trim().length(2).toUpperCase(),
  zip: z.string().trim().min(3),
  phone: z.string().trim().optional(),
  email: z.string().email().optional().or(z.literal('')),
  practice_profile: z.enum(['places_or_removes','no_amalgam_certified','exempt_specialty','mobile_unit','no_sewer_discharge']).default('places_or_removes'),
  wastewater_destination: z.enum(['potw','septic','centralized_waste_treatment','other']).default('potw'),
  amalgam_chair_count: z.coerce.number().int().min(0).optional().or(z.literal('') as unknown as z.ZodType<number | undefined>),
  owner_names: z.string().optional(),
  operator_names: z.string().optional(),
  opened_on: z.string().optional(),
  authority_name: z.string().optional()
})

export type ClinicImportRow = z.infer<typeof ClinicImportRowSchema>

export function parseClinicCsv(csv: string) {
  const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true })
  return parsed.data.map((row, index) => {
    const result = ClinicImportRowSchema.safeParse(row)
    return { index: index + 2, row, result }
  })
}
