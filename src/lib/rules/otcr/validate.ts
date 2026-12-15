import { z } from 'zod'
import type { Issue } from '../types'
import { determineApplicability } from '../federal-core/applicability'
import { validateCleaner } from '../cleaners'

export const OtcrSchema = z.object({
  kind: z.enum(['initial', 'ownership_transfer', 'amended']),
  facilityName: z.string().trim().min(1),
  physicalAddress: z.string().trim().min(1),
  mailingAddress: z.string().trim().min(1),
  phone: z.string().trim().min(7),
  email: z.string().email(),
  ownerNames: z.array(z.string().trim().min(1)).min(1),
  operatorNames: z.array(z.string().trim().min(1)).min(1),
  profile: z.enum(['places_or_removes', 'no_amalgam_certified', 'exempt_specialty', 'mobile_unit', 'no_sewer_discharge']),
  wastewaterDestination: z.enum(['potw', 'septic', 'centralized_waste_treatment', 'other']),
  noAmalgamCertification: z.boolean().optional(),
  chairCount: z.number().int().min(1).optional(),
  separators: z.array(z.object({
    make: z.string().trim().min(1), model: z.string().trim().min(1),
    certification: z.enum(['ISO_11143', 'ANSI_ADA_108', 'equivalent_95pct', 'non_certified', 'unknown']),
    certificationDocId: z.string().optional(), installedOn: z.string(),
    grandfathered: z.boolean().default(false), operatedBy: z.enum(['third_party', 'facility_staff']),
    serviceProviderName: z.string().optional(), serviceProviderPermit: z.string().optional()
  })).optional(),
  bmpWasteAmalgamCertified: z.boolean().optional(),
  bmpLineCleanersCertified: z.boolean().optional(),
  cleanerCategory: z.string().optional(), cleanerPh: z.number().min(0).max(14).optional(),
  recyclerName: z.string().trim().optional(),
  signerName: z.string().trim().min(1), signerTitle: z.string().trim().min(1),
  signerCapacity: z.enum(['corporate_officer', 'general_partner_or_proprietor', 'authorized_representative']),
  authorizationOnFile: z.boolean().optional(),
  signaturePresent: z.boolean(), signedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  transferDate: z.string().optional()
})

export type OtcrInput = z.infer<typeof OtcrSchema>

export function validateOtcr(input: OtcrInput, today = new Date().toISOString().slice(0, 10)): Issue[] {
  const issues: Issue[] = []
  const parsed = OtcrSchema.safeParse(input)
  if (!parsed.success) {
    for (const item of parsed.error.issues) issues.push({ ruleId: 'otcr-schema', severity: 'block', field: String(item.path.join('.')), message: item.message, source: 'internal' })
  }

  const applicability = determineApplicability({
    name: input.facilityName, addressLine1: input.physicalAddress, city: '', state: '', zip: '',
    practiceProfile: input.profile,
    wastewaterDestination: input.wastewaterDestination,
    authorityConfirmed: false
  })

  if (!applicability.subject) {
    if (input.profile === 'no_amalgam_certified' && !input.noAmalgamCertification) {
      issues.push({ ruleId: 'otcr-no-amalgam-cert', severity: 'block', field: 'noAmalgamCertification', message: 'The no-amalgam certification is required.', labelRef: '40 CFR 441.10(f), 441.50(a)(3)(i)', source: 'cfr' })
    }
    return issues
  }

  if (!input.chairCount || input.chairCount < 1) issues.push({ ruleId: 'otcr-chair-count', severity: 'block', field: 'chairCount', message: 'At least one amalgam chair is required.', labelRef: '40 CFR 441.50(a)(3)(ii)(C)', source: 'cfr' })
  if (!input.separators?.length) issues.push({ ruleId: 'otcr-separator-required', severity: 'block', field: 'separators', message: 'At least one separator or equivalent device is required.', labelRef: '40 CFR 441.30(a)', source: 'cfr' })

  for (const separator of input.separators ?? []) {
    if (!['ISO_11143', 'ANSI_ADA_108', 'equivalent_95pct'].includes(separator.certification) && !separator.grandfathered) {
      issues.push({ ruleId: 'otcr-separator-cert', severity: 'block', field: 'separators', message: 'Separator certification is missing or unsupported.', labelRef: '40 CFR 441.30(a)', source: 'cfr' })
    }
    if (!separator.certificationDocId && !separator.grandfathered) {
      issues.push({ ruleId: 'otcr-cert-document', severity: 'block', field: 'separators.certificationDocId', message: 'Certification evidence is required.', labelRef: '40 CFR 441.50(b)', source: 'cfr' })
    }
    if (separator.installedOn > today) issues.push({ ruleId: 'otcr-installed-future', severity: 'block', field: 'separators.installedOn', message: 'Installed date cannot be in the future.', source: 'internal' })
  }

  if (!input.bmpWasteAmalgamCertified) issues.push({ ruleId: 'otcr-bmp-waste', severity: 'block', field: 'bmpWasteAmalgamCertified', message: 'Waste amalgam BMP certification is required.', labelRef: '40 CFR 441.30(b)(1)', source: 'cfr' })
  if (!input.bmpLineCleanersCertified) issues.push({ ruleId: 'otcr-bmp-cleaners', severity: 'block', field: 'bmpLineCleanersCertified', message: 'Line cleaner BMP certification is required.', labelRef: '40 CFR 441.30(b)(2)', source: 'cfr' })
  if (!input.recyclerName) issues.push({ ruleId: 'otcr-recycler', severity: 'block', field: 'recyclerName', message: 'Name the recycler used for waste amalgam.', source: 'internal' })

  if (input.cleanerCategory) {
    const cleaner = validateCleaner(input.cleanerCategory, input.cleanerPh)
    if (!cleaner.ok) issues.push({ ruleId: 'otcr-cleaner-ph', severity: 'block', field: 'cleanerPh', message: cleaner.message, labelRef: '40 CFR 441.30(b)(2)', source: 'cfr' })
  }

  if (!input.signaturePresent || !input.signedDate) issues.push({ ruleId: 'otcr-signature', severity: 'block', field: 'signaturePresent', message: 'Signature and signed date are required.', labelRef: '40 CFR 441.50(a)(2)', source: 'cfr' })
  if (input.signerCapacity === 'authorized_representative' && !input.authorizationOnFile) {
    issues.push({ ruleId: 'otcr-authorized-representative', severity: 'block', field: 'authorizationOnFile', message: 'Written authorization must be on file for a duly authorized representative.', labelRef: '40 CFR 403.12(l)', source: 'cfr' })
  }
  if (input.kind === 'ownership_transfer' && !input.transferDate) {
    issues.push({ ruleId: 'otcr-transfer-date', severity: 'block', field: 'transferDate', message: 'Ownership transfer date is required.', labelRef: '40 CFR 441.50(a)(1), (4)', source: 'cfr' })
  }

  return issues
}

export function isGenerationAllowed(input: OtcrInput, today?: string) {
  const issues = validateOtcr(input, today)
  return { allowed: issues.every((issue) => issue.severity !== 'block'), issues }
}
