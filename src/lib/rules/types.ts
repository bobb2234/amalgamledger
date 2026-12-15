export type Severity = 'block' | 'warn' | 'info'
export type Source = 'cfr' | 'epa_faq' | 'authority' | 'internal' | 'unverified'
export type ClinicStatus = 'green' | 'yellow' | 'red' | 'not_applicable'

export interface Issue {
  ruleId: string
  severity: Severity
  field?: string
  message: string
  labelRef?: string
  source: Source
}

export interface Rule<Input, Context = unknown> {
  id: string
  severity: Severity
  labelRef?: string
  source: Source
  check(input: Input, ctx: Context): Issue | null
}
