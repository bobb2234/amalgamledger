import { z } from 'zod'

export const PracticeProfileSchema = z.enum([
  'places_or_removes',
  'no_amalgam_certified',
  'exempt_specialty',
  'mobile_unit',
  'no_sewer_discharge'
])

export const WastewaterDestinationSchema = z.enum([
  'potw',
  'septic',
  'centralized_waste_treatment',
  'other'
])

export const ClinicSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1),
  addressLine1: z.string().trim().min(1),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(1),
  state: z.string().length(2),
  zip: z.string().trim().min(3),
  practiceProfile: PracticeProfileSchema,
  wastewaterDestination: WastewaterDestinationSchema,
  amalgamChairCount: z.number().int().min(0).optional(),
  openedOn: z.string().optional(),
  authorityConfirmed: z.boolean().default(false)
})

export type ClinicInput = z.infer<typeof ClinicSchema>
