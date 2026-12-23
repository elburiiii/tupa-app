/** Row types matching supabase/migrations. Keep in sync with the schema. */

export const CATEGORIES = [
  'electricity', 'telecom', 'internet', 'insurance', 'gym',
  'streaming', 'rent', 'loan', 'subscription', 'other',
] as const
export type ContractCategory = (typeof CATEGORIES)[number]

export const TERM_TYPES = ['fixed_term', 'open_ended', 'auto_renewing'] as const
export type TermType = (typeof TERM_TYPES)[number]

/** Months between bills. */
export const BILLING_INTERVALS = [1, 2, 3, 4, 6, 12] as const
export type BillingInterval = (typeof BILLING_INTERVALS)[number]

export const PRICE_TYPES = ['fixed', 'spot', 'variable'] as const
export type PriceType = (typeof PRICE_TYPES)[number]

export interface DocumentRow {
  id: string
  user_id: string
  storage_path: string
  original_name: string | null
  mime_type: string
  size_bytes: number
  sha256: string
  source: 'upload' | 'email'
  status: 'uploaded' | 'extracting' | 'needs_review' | 'confirmed' | 'failed'
  created_at: string
}

export interface ContractRow {
  id: string
  user_id: string
  document_id: string | null
  provider_name: string
  category: ContractCategory
  price_type: PriceType
  /** Spot-price margin in c/kWh; only for price_type 'spot'. */
  spot_margin_cents_kwh: number | null
  /** Amount per bill. For 'spot': the base fee per month. */
  price_amount: number | null
  /** Price once the campaign ends, same unit as price_amount. */
  price_after_amount: number | null
  /** Null = one-off payment. */
  billing_interval_months: BillingInterval | null
  /** The day a campaign price or free trial ends. */
  campaign_end_date: string | null
  term_type: TermType
  end_date: string | null
  notice_period_days: number | null
  notice_deadline: string | null
  status: 'active' | 'cancelled' | 'archived'
  created_at: string
}

/** The fields a user fills in. The database adds the rest. */
export type ContractInput = Pick<
  ContractRow,
  | 'provider_name' | 'category' | 'price_type' | 'spot_margin_cents_kwh' | 'price_amount'
  | 'price_after_amount' | 'billing_interval_months' | 'campaign_end_date' | 'term_type'
  | 'end_date' | 'notice_period_days'
>
