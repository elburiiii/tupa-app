import { Settings } from '../components/Settings'
import { supabase } from '../lib/supabase'

export function SettingsPage() {
  return <Settings onSignOut={() => supabase.auth.signOut()} />
}
