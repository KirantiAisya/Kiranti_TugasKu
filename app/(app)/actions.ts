'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseEnv } from '@/lib/supabase/config'

/** Logout dan hapus sesi Supabase. */
export async function signOut() {
  if (!getSupabaseEnv()) redirect('/setup')

  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
