import { z } from 'zod'

export const SeparatorSchema = z.object({
  id: z.string().optional(),
  make: z.string().trim().min(1),
  model: z.string().trim().min(1),
  installedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  certification: z.enum(['ISO_11143', 'ANSI_ADA_108', 'equivalent_95pct', 'non_certified', 'unknown']),
  grandfathered: z.boolean().default(false),
  certificationDocId: z.string().optional(),
  manualDocId: z.string().optional(),
  inspectionIntervalDays: z.number().int().positive().default(30),
  canisterReplaceIntervalDays: z.number().int().positive().optional()
})

export type SeparatorInput = z.infer<typeof SeparatorSchema>
