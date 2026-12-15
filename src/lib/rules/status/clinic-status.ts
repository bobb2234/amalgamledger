import type { ClinicStatus, Issue } from '../types'

export interface StatusSnapshot {
  subject: boolean
  authorityConfirmed: boolean
  hasSeparator: boolean
  separatorIssues: Array<{ certified: boolean; grandfathered: boolean; installedOn: string; inspectionIntervalDays: number; lastInspectionOn?: string; canisterIntervalDays?: number; lastCanisterOn?: string; manualPresent: boolean; certificationDocPresent: boolean }>
  otcrRequired: boolean
  otcrFiled: boolean
  otcrGenerated: boolean
  ownershipTransferDue?: string
  transferOtcrFiled: boolean
  manifestLastPickupOn?: string
  lineCleanerNonCompliant: boolean
  staffAttestationMissing: boolean
  requirePhotoProof: boolean
  maintenanceWithoutPhoto: boolean
  grandfatherCutoff: string
  today: string
  manifestGapMonths: number
  photoProofSetting?: boolean
}

function monthsBefore(today: string, months: number) {
  const date = new Date(`${today}T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() - months)
  return date.toISOString().slice(0, 10)
}

function daysBetween(from: string, to: string) {
  return Math.ceil((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / 86400000)
}

export function determineClinicStatus(input: StatusSnapshot): { status: ClinicStatus; reasons: Issue[] } {
  if (!input.subject) return { status: 'not_applicable', reasons: [{ ruleId: 'clinic-not-applicable', severity: 'info', message: 'Federal rule applicability is not active for this clinic.', labelRef: '40 CFR 441.10', source: 'cfr' }] }

  const reasons: Issue[] = []
  if (!input.hasSeparator) reasons.push({ ruleId: 'status-no-separator', severity: 'block', message: 'No amalgam separator or equivalent device is recorded.', labelRef: '40 CFR 441.30(a)', source: 'cfr' })
  if (input.otcrRequired && !input.otcrFiled) {
    reasons.push({ ruleId: 'status-otcr-missing', severity: 'block', message: input.otcrGenerated ? 'OTCR generated but not marked as filed.' : 'No filed OTCR is on record.', labelRef: '40 CFR 441.50(a)', source: 'cfr' })
  }
  if (input.ownershipTransferDue && input.ownershipTransferDue < input.today && !input.transferOtcrFiled) {
    reasons.push({ ruleId: 'status-transfer-overdue', severity: 'block', message: 'Ownership-transfer OTCR is past due.', labelRef: '40 CFR 441.50(a)(4)', source: 'cfr' })
  }
  if (input.lineCleanerNonCompliant) reasons.push({ ruleId: 'status-line-cleaner', severity: 'block', message: 'A non-compliant line cleaner was recorded.', labelRef: '40 CFR 441.30(b)(2)', source: 'cfr' })

  for (const separator of input.separatorIssues) {
    if (!separator.certified && !separator.grandfathered) reasons.push({ ruleId: 'status-separator-cert', severity: 'block', message: 'Separator is not certified and is not grandfathered.', labelRef: '40 CFR 441.30(a)', source: 'cfr' })
    if (separator.grandfathered && separator.installedOn && input.grandfatherCutoff < input.today) reasons.push({ ruleId: 'status-grandfather-cutoff', severity: 'block', message: 'Grandfather cutoff has passed for this non-certified separator.', labelRef: '40 CFR 441.30(a)(1)(iii)', source: 'cfr' })

    const inspectionDue = separator.lastInspectionOn
      ? new Date(`${separator.lastInspectionOn}T00:00:00Z`).getTime() + separator.inspectionIntervalDays * 86400000
      : new Date(`${input.today}T00:00:00Z`).getTime() + 1
    const dueIso = new Date(inspectionDue).toISOString().slice(0, 10)
    if (dueIso < input.today) reasons.push({ ruleId: 'status-inspection-overdue', severity: 'block', message: 'Separator inspection is overdue.', source: 'internal' })
    else if (daysBetween(input.today, dueIso) <= 14) reasons.push({ ruleId: 'status-inspection-soon', severity: 'warn', message: 'Separator inspection is due within 14 days.', source: 'internal' })

    if (separator.canisterIntervalDays) {
      const last = separator.lastCanisterOn
      const due = last ? new Date(`${last}T00:00:00Z`).getTime() + separator.canisterIntervalDays * 86400000 : new Date(`${input.today}T00:00:00Z`).getTime() + 1
      const dueIsoCanister = new Date(due).toISOString().slice(0, 10)
      if (dueIsoCanister < input.today) reasons.push({ ruleId: 'status-canister-overdue', severity: 'block', message: 'Amalgam retaining unit replacement is overdue per the configured interval.', labelRef: '40 CFR 441.30(a)', source: 'internal' })
      else if (daysBetween(input.today, dueIsoCanister) <= 14) reasons.push({ ruleId: 'status-canister-soon', severity: 'warn', message: 'Canister replacement is due within 14 days.', source: 'internal' })
    }
    if (!separator.manualPresent) reasons.push({ ruleId: 'status-manual-missing', severity: 'warn', message: 'Manufacturer operating manual is missing.', labelRef: '40 CFR 441.50(b)(5)', source: 'cfr' })
    if (!separator.certificationDocPresent) reasons.push({ ruleId: 'status-cert-missing', severity: 'warn', message: 'Separator certification evidence is missing.', labelRef: '40 CFR 441.30(a)', source: 'cfr' })
  }

  if (input.manifestLastPickupOn && input.manifestLastPickupOn < monthsBefore(input.today, input.manifestGapMonths)) {
    reasons.push({ ruleId: 'status-manifest-gap', severity: 'warn', message: `No manifest logged within the configured ${input.manifestGapMonths}-month threshold.`, source: 'internal' })
  }
  if (!input.manifestLastPickupOn) reasons.push({ ruleId: 'status-manifest-missing', severity: 'warn', message: 'No recycling manifest is recorded.', labelRef: '40 CFR 441.50(b)(3)', source: 'cfr' })
  if (input.staffAttestationMissing) reasons.push({ ruleId: 'status-attestation-missing', severity: 'warn', message: 'Current-year staff BMP attestation is missing or expired.', source: 'internal' })
  if ((input.requirePhotoProof || input.photoProofSetting) && input.maintenanceWithoutPhoto) reasons.push({ ruleId: 'status-photo-proof', severity: 'warn', message: 'Maintenance event is missing required photo proof.', source: 'internal' })
  if (!input.authorityConfirmed) reasons.push({ ruleId: 'status-authority-unconfirmed', severity: 'warn', message: 'Control Authority has not been confirmed with the sewer utility or state agency.', source: 'authority' })

  if (reasons.some((reason) => reason.severity === 'block')) return { status: 'red', reasons }
  if (reasons.some((reason) => reason.severity === 'warn')) return { status: 'yellow', reasons }
  return { status: 'green', reasons: [] }
}
