export interface AuthorityRouteInput { state: string; receivesSewerBill: boolean; authorityName?: string }

export function routeAuthority(input: AuthorityRouteInput) {
  const state = input.state.toUpperCase()
  const overlayKey = state === 'CA' ? 'ca' : state === 'NY' ? 'ny' : state === 'WA' ? 'wa' : 'generic'
  if (input.authorityName) {
    return { authorityId: null, confidence: 'user_confirmed' as const, overlayKey, nextSteps: ['Keep the selected authority', 'Confirm the authority relationship with the sewer utility'] }
  }
  if (input.receivesSewerBill) {
    return { authorityId: null, confidence: 'suggested' as const, overlayKey, nextSteps: ['Search or add the municipal sewer utility', 'Confirm it is the dental facility Control Authority'] }
  }
  return { authorityId: null, confidence: 'unknown' as const, overlayKey, nextSteps: ['Contact the sewer utility or state agency', 'Confirm the Control Authority before filing'] }
}
