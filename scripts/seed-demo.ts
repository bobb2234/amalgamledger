import { faker } from '@faker-js/faker'

faker.seed(441241)

export function createDemoSeed() {
  return {
    organization: 'Bright Smile Dental Group',
    clinics: Array.from({ length: 24 }, (_, index) => ({
      externalId: `BS-${String(index + 1).padStart(3, '0')}`,
      name: `Bright Smile Clinic ${index + 1}`,
      state: ['CA','NY','WA','TX','CA','NY'][index % 6],
      status: ['green','green','yellow','red','green','not_applicable'][(index * 5) % 6]
    }))
  }
}

console.log(JSON.stringify(createDemoSeed(), null, 2))
