import { describe, expect, it } from 'vitest'
import { determineApplicability } from '../../src/lib/rules/federal-core/applicability'
import { validateCleaner } from '../../src/lib/rules/cleaners'
import { validateOtcr, isGenerationAllowed } from '../../src/lib/rules/otcr/validate'
import { determineClinicStatus } from '../../src/lib/rules/status/clinic-status'
import { routeAuthority } from '../../src/lib/rules/jurisdiction/route-authority'
import { getOverlay } from '../../src/lib/rules/overlays'

const baseClinic = {
  name: 'Test Dental', addressLine1: '1 Main St', city: 'Test', state: 'TX', zip: '75001',
  practiceProfile: 'places_or_removes' as const, wastewaterDestination: 'potw' as const,
  authorityConfirmed: false
}

const validOtcr = {
  kind: 'initial' as const,
  facilityName: 'Test Dental', physicalAddress: '1 Main St', mailingAddress: 'PO Box 1',
  phone: '555-123-4567', email: 'office@example.com', ownerNames: ['Owner'], operatorNames: ['Operator'],
  profile: 'places_or_removes' as const, wastewaterDestination: 'potw' as const,
  chairCount: 4,
  separators: [{ make: 'Test', model: 'S1', certification: 'ISO_11143' as const, certificationDocId: 'doc-1', installedOn: '2024-01-01', grandfathered: false, operatedBy: 'facility_staff' as const }],
  bmpWasteAmalgamCertified: true, bmpLineCleanersCertified: true,
  cleanerCategory: 'neutral_enzymatic', cleanerPh: 7, recyclerName: 'Recycler',
  signerName: 'Alex Smith', signerTitle: 'Owner', signerCapacity: 'corporate_officer' as const,
  signaturePresent: true, signedDate: '2026-12-15'
}

describe('federal applicability', () => {
  it('subjectes a conventional dental practice', () => {
    expect(determineApplicability(baseClinic)).toMatchObject({ subject: true, otcrRequired: true })
  })
  it('exempts a septic or no-sewer discharge', () => {
    expect(determineApplicability({ ...baseClinic, practiceProfile: 'no_sewer_discharge' })).toMatchObject({ subject: false, otcrRequired: false })
  })
  it('handles exempt specialties', () => {
    expect(determineApplicability({ ...baseClinic, practiceProfile: 'exempt_specialty' })).toMatchObject({ subject: false, labelRef: '40 CFR 441.10(c)' })
  })
})

describe('cleaner validation', () => {
  it('blocks oxidizing cleaner with pH below 6', () => {
    expect(validateCleaner('bleach_hypochlorite', 5.5).ok).toBe(false)
  })
  it('allows neutral cleaner at pH 7', () => {
    expect(validateCleaner('neutral_enzymatic', 7).ok).toBe(true)
  })
})

describe('OTCR validation', () => {
  it('allows a complete valid report', () => {
    expect(isGenerationAllowed(validOtcr, '2026-12-15').allowed).toBe(true)
  })
  it('blocks missing separator certification', () => {
    const result = isGenerationAllowed({ ...validOtcr, separators: [{ ...validOtcr.separators[0], certification: 'unknown', certificationDocId: undefined }] }, '2026-12-15')
    expect(result.allowed).toBe(false)
  })
  it('blocks missing BMP and recycler', () => {
    const result = validateOtcr({ ...validOtcr, bmpWasteAmalgamCertified: false, recyclerName: '' }, '2026-12-15')
    expect(result.some((issue) => issue.ruleId === 'otcr-bmp-waste')).toBe(true)
  })
})

describe('clinic status', () => {
  const greenBase = {
    subject: true, authorityConfirmed: true, hasSeparator: true,
    otcrRequired: true, otcrFiled: true, otcrGenerated: true,
    transferOtcrFiled: true, manifestLastPickupOn: '2026-11-01',
    lineCleanerNonCompliant: false, staffAttestationMissing: false,
    requirePhotoProof: false, maintenanceWithoutPhoto: false,
    grandfatherCutoff: '2027-06-14', today: '2026-12-15', manifestGapMonths: 12,
    separatorIssues: [{ certified: true, grandfathered: false, installedOn: '2024-01-01', inspectionIntervalDays: 30, lastInspectionOn: '2026-12-01', manualPresent: true, certificationDocPresent: true, canisterIntervalDays: 365, lastCanisterOn: '2026-12-01' }]
  }
  it('returns green for a complete record set', () => {
    expect(determineClinicStatus(greenBase).status).toBe('green')
  })
  it('returns red for missing separator', () => {
    expect(determineClinicStatus({ ...greenBase, hasSeparator: false }).status).toBe('red')
  })
  it('returns yellow for missing attestation', () => {
    expect(determineClinicStatus({ ...greenBase, staffAttestationMissing: true }).status).toBe('yellow')
  })
  it('returns not applicable for an exempt clinic', () => {
    expect(determineClinicStatus({ ...greenBase, subject: false }).status).toBe('not_applicable')
  })
})

describe('authority routing', () => {
  it('suggests the sewer utility route', () => {
    expect(routeAuthority({ state: 'TX', receivesSewerBill: true }).overlayKey).toBe('generic')
  })
  it('uses the California overlay skeleton', () => {
    expect(routeAuthority({ state: 'CA', receivesSewerBill: true }).overlayKey).toBe('ca')
  })
})

describe('jurisdiction overlay verification', () => {
  it('keeps state overlays unverified', () => {
    expect(getOverlay('ca').verified).toBe(false)
    expect(getOverlay('ny').verified).toBe(false)
    expect(getOverlay('wa').verified).toBe(false)
  })
})
