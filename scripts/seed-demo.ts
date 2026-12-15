import fs from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((line) => line && !line.startsWith('#')).map((line) => { const i = line.indexOf('='); return [line.slice(0, i), line.slice(i + 1).trim()] }))

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })

async function main() {
  const email = env.DEMO_USER_EMAIL
  const password = env.DEMO_USER_PASSWORD
  if (!email || !password) throw new Error('DEMO_USER_EMAIL and DEMO_USER_PASSWORD are required')

  let userId: string
  const existing = await admin.auth.admin.listUsers()
  if (existing.error) throw existing.error
  const existingUser = existing.data.users.find((user) => user.email === email)

  if (existingUser) {
    userId = existingUser.id
  } else {
    const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { workspace_name: 'Bright Smile Dental Group', workspace_type: 'dso' } })
    if (created.error) throw created.error
    userId = created.data.user.id
  }

  const { data: existingOrg } = await admin.from('organizations').select('id').eq('name', 'Bright Smile Dental Group').eq('is_demo', true).maybeSingle()
  let orgId = existingOrg?.id

  if (!orgId) {
    const org = await admin.from('organizations').insert({ name: 'Bright Smile Dental Group', org_type: 'dso', is_demo: true }).select('id').single()
    if (org.error) throw org.error
    orgId = org.data.id
  }

  await admin.from('memberships').upsert({ org_id: orgId, user_id: userId, role: 'owner', full_name: 'Demo Compliance Officer' }, { onConflict: 'org_id,user_id' })

  const states = ['CA', 'NY', 'WA', 'TX', 'FL', 'IL', 'NJ', 'OH']
  for (let index = 0; index < 24; index++) {
    await admin.from('clinics').upsert({
      org_id: orgId,
      external_id: `BS-${String(index + 1).padStart(3, '0')}`,
      name: `Bright Smile Clinic ${index + 1}`,
      address_line1: `${100 + index} Main Street`,
      city: ['Los Angeles', 'New York', 'Seattle', 'Dallas', 'Miami', 'Chicago', 'Newark', 'Columbus'][index % 8],
      state: states[index % states.length],
      zip: String(10000 + index),
      practice_profile: 'places_or_removes',
      wastewater_destination: 'potw',
      amalgam_chair_count: 4,
      status: 'active',
    }, { onConflict: 'org_id,external_id' })
  }

  console.log('DEMO_AUTH_AND_DATA=PASSED')
}

main().catch((error) => { console.error(error instanceof Error ? error.message : String(error)); process.exit(1) })
