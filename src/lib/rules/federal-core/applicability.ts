import type { ClinicInput } from '../schema/clinic'
import type { Issue } from '../types'

export interface ApplicabilityResult {
  subject: boolean
  otcrRequired: boolean
  reason: string
  labelRef: string
  source: 'cfr' | 'internal' | 'unverified'
}

export function determineApplicability(clinic: ClinicInput): ApplicabilityResult {
  if (clinic.practiceProfile === 'no_sewer_discharge' || clinic.wastewaterDestination === 'septic' || clinic.wastewaterDestination === 'centralized_waste_treatment') {
    return { subject: false, otcrRequired: false, reason: 'No amalgam process wastewater discharge to a POTW.', labelRef: '40 CFR 441.10(e)', source: 'cfr' }
  }
  if (clinic.practiceProfile === 'mobile_unit') {
    return { subject: false, otcrRequired: false, reason: 'Mobile-unit wastewater discharge is not covered.', labelRef: '40 CFR 441.10(d)', source: 'cfr' }
  }
  if (clinic.practiceProfile === 'exempt_specialty') {
    return { subject: false, otcrRequired: false, reason: 'Exclusively exempt specialty practice.', labelRef: '40 CFR 441.10(c)', source: 'cfr' }
  }
  if (clinic.practiceProfile === 'no_amalgam_certified') {
    return { subject: false, otcrRequired: true, reason: 'No-amalgam certification may be required in the OTCR.', labelRef: '40 CFR 441.10(f), 441.50', source: 'cfr' }
  }
  return { subject: true, otcrRequired: true, reason: 'Dental practice places or removes amalgam and discharges to a POTW.', labelRef: '40 CFR 441.10(a)', source: 'cfr' }
}

export function applicabilityIssue(result: ApplicabilityResult): Issue | null {
  if (result.subject) return null
  return {
    ruleId: 'federal-applicability',
    severity: 'info',
    message: result.reason,
    labelRef: result.labelRef,
    source: result.source
  }
}
