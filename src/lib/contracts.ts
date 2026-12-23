import { FREE_CONTRACT_LIMIT } from './config'
import { supabase } from './supabase'
import type { ContractInput, ContractRow } from './types'

/** True when the user already has the free tier's maximum number of active contracts. */
export async function isAtContractLimit(): Promise<boolean> {
  const { count, error } = await supabase
    .from('contracts')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'active')
  if (error) throw error
  return (count ?? 0) >= FREE_CONTRACT_LIMIT
}

export async function listActiveContracts(): Promise<ContractRow[]> {
  const { data, error } = await supabase.from('contracts').select('*').eq('status', 'active')
  if (error) throw error
  return data as ContractRow[]
}

/** Saves a contract the user typed in. Returns the row, including the computed notice_deadline. */
export async function createContract(
  userId: string,
  input: ContractInput,
  documentId: string | null = null,
): Promise<ContractRow> {
  const { data, error } = await supabase
    .from('contracts')
    .insert({ ...input, user_id: userId, document_id: documentId, confirmed_at: new Date().toISOString() })
    .select()
    .single()
  if (error) throw error
  return data as ContractRow
}

export async function getContract(id: string): Promise<ContractRow> {
  const { data, error } = await supabase.from('contracts').select('*').eq('id', id).single()
  if (error) throw error
  return data as ContractRow
}

export async function updateContract(id: string, input: ContractInput): Promise<ContractRow> {
  const { data, error } = await supabase.from('contracts').update(input).eq('id', id).select().single()
  if (error) throw error
  return data as ContractRow
}

export async function deleteContract(id: string): Promise<void> {
  const { error } = await supabase.from('contracts').delete().eq('id', id)
  if (error) throw error
}

/** Undoes a delete by saving the same row again. */
export async function restoreContract(contract: ContractRow): Promise<void> {
  const { error } = await supabase.from('contracts').insert(contract)
  if (error) throw error
}
