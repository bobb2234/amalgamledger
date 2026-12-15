export const genericOverlay = {
  key: 'generic', name: 'Federal minimum', verified: true,
  extraOtcrFields: {}, extraRules: [], answerSheet: {},
  notes: ['Authority-specific forms and requirements may differ.']
}

export const caOverlay = { key: 'ca', name: 'California', verified: false, sourceStatus: 'unverified', extraOtcrFields: {}, extraRules: [], answerSheet: {}, notes: ['Authority forms and extra requirements are not verified. Confirm with the California Water Boards or local Control Authority.'] }
export const nyOverlay = { key: 'ny', name: 'New York', verified: false, sourceStatus: 'unverified', extraOtcrFields: {}, extraRules: [], answerSheet: {}, notes: ['Authority forms and extra requirements are not verified. Confirm with NYS DEC or the delegated local Control Authority.'] }
export const waOverlay = { key: 'wa', name: 'Washington', verified: false, sourceStatus: 'unverified', extraOtcrFields: {}, extraRules: [], answerSheet: {}, notes: ['Authority forms and extra requirements are not verified. Confirm with Washington Ecology or the delegated local Control Authority.'] }
