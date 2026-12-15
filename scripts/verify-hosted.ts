import fs from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((line) => line && !line.startsWith('#')).map((line) => { const i = line.indexOf('='); return [line.slice(0, i), line.slice(i + 1).trim()] }))
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
const assert = (condition: boolean, message: string) => { if (!condition) throw new Error(message) }

async function main() {
  const run = Date.now().toString()
  const password = `Verify-${run}-Aa1!`
  const emailA = `rls-a-${run}@example.com`
  const emailB = `rls-b-${run}@example.com`
  let orgA: string | undefined, orgB: string | undefined, userA: string | undefined, userB: string | undefined

  try {
    const createdA = await admin.auth.admin.createUser({ email: emailA, password, email_confirm: true })
    const createdB = await admin.auth.admin.createUser({ email: emailB, password, email_confirm: true })
    if (createdA.error) throw createdA.error
    if (createdB.error) throw createdB.error
    userA = createdA.data.user.id
    userB = createdB.data.user.id

    const orgAResult = await admin.from('organizations').insert({ name: 'RLS Verify A', org_type: 'practice' }).select('id').single()
    const orgBResult = await admin.from('organizations').insert({ name: 'RLS Verify B', org_type: 'practice' }).select('id').single()
    if (orgAResult.error) throw orgAResult.error
    if (orgBResult.error) throw orgBResult.error
    orgA = orgAResult.data.id
    orgB = orgBResult.data.id

    const memberships = await admin.from('memberships').insert([
      { org_id: orgA, user_id: userA, role: 'owner' },
      { org_id: orgB, user_id: userB, role: 'owner' },
    ])
    if (memberships.error) throw memberships.error

    const clinicAResult = await admin.from('clinics').insert({ org_id: orgA, name: 'RLS Clinic A', address_line1: '1 Verify St', city: 'Test', state: 'TX', zip: '75001', practice_profile: 'places_or_removes' }).select('id').single()
    const clinicBResult = await admin.from('clinics').insert({ org_id: orgB, name: 'RLS Clinic B', address_line1: '2 Verify St', city: 'Test', state: 'TX', zip: '75001', practice_profile: 'places_or_removes' }).select('id').single()
    if (clinicAResult.error) throw clinicAResult.error
    if (clinicBResult.error) throw clinicBResult.error

    const sessionA = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
    const sessionB = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
    const loginA = await sessionA.auth.signInWithPassword({ email: emailA, password })
    const loginB = await sessionB.auth.signInWithPassword({ email: emailB, password })
    if (loginA.error) throw loginA.error
    if (loginB.error) throw loginB.error

    const visibleA = await sessionA.from('clinics').select('id')
    const visibleB = await sessionB.from('clinics').select('id')
    if (visibleA.error) throw visibleA.error
    if (visibleB.error) throw visibleB.error
    assert(Boolean(visibleA.data?.some((row) => row.id === clinicAResult.data.id) && !visibleA.data?.some((row) => row.id === clinicBResult.data.id)), 'RLS isolation failed for user A')
    assert(Boolean(visibleB.data?.some((row) => row.id === clinicBResult.data.id) && !visibleB.data?.some((row) => row.id === clinicAResult.data.id)), 'RLS isolation failed for user B')

    const maintenance = await sessionA.from('maintenance_events').insert({ org_id: orgA, clinic_id: clinicAResult.data.id, kind: 'inspection', performed_on: new Date().toISOString().slice(0, 10), performed_by_name: 'Verification', result: 'ok' }).select('id').single()
    if (maintenance.error) throw maintenance.error
    const maintenanceUpdate = await sessionA.from('maintenance_events').update({ result: 'issue_found' }).eq('id', maintenance.data.id)
    assert(Boolean(maintenanceUpdate.error), 'Maintenance append-only trigger did not reject update')

    const audit = await sessionA.from('audit_events').insert({ org_id: orgA, clinic_id: clinicAResult.data.id, event: 'hosted_rls_verification', meta: { run } }).select('id,hash').single()
    if (audit.error) throw audit.error
    assert(Boolean(audit.data.hash), 'Audit chain did not produce a hash')
    const auditUpdate = await sessionA.from('audit_events').update({ event: 'mutated' }).eq('id', audit.data.id)
    assert(Boolean(auditUpdate.error), 'Audit append-only trigger did not reject update')

    const anonClient = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
    const waitlist = await anonClient.from('waitlist').insert({ email: `waitlist-${run}@example.com`, state: 'TX' })
    assert(!waitlist.error, 'Anonymous waitlist insert was rejected')

    console.log('HOSTED_RLS=PASSED')
    console.log('APPEND_ONLY_TRIGGERS=PASSED')
    console.log('AUDIT_CHAIN=PASSED')
    console.log('WAITLIST_INSERT=PASSED')
  } finally {
    await admin.from('waitlist').delete().like('email', 'waitlist-%@example.com')
    if (orgA) await admin.from('organizations').delete().eq('id', orgA)
    if (orgB) await admin.from('organizations').delete().eq('id', orgB)
    if (userA) await admin.auth.admin.deleteUser(userA)
    if (userB) await admin.auth.admin.deleteUser(userB)
  }
}

main().catch((error) => { console.error(error instanceof Error ? error.message : String(error)); process.exit(1) })
