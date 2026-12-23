import { supabase } from './supabase'

export async function isOnboarded(userId: string): Promise<boolean> {
  const { data, error } = await supabase.from('profiles').select('onboarded_at').eq('id', userId).single()
  if (error) throw error
  return data.onboarded_at !== null
}

export async function markOnboarded(userId: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ onboarded_at: new Date().toISOString() }).eq('id', userId)
  if (error) throw error
}
