-- First-run onboarding, billing interval and campaign end date.

-- Null until the user finishes the first-run steps. Existing users with
-- contracts skip them.
alter table public.profiles add column onboarded_at timestamptz;
update public.profiles p set onboarded_at = now()
  where exists (select 1 from public.contracts c where c.user_id = p.id);

-- How often the bill comes, in months. Null = a one-off payment.
--   price_amount is the amount per bill, except for spot electricity, where it
--   is the base fee per month whatever the billing interval.
alter table public.contracts
  add column billing_interval_months int
    check (billing_interval_months in (1, 2, 3, 4, 6, 12)),
  -- The day the campaign price or free trial ends. price_after_amount applies from then.
  add column campaign_end_date date;

update public.contracts set billing_interval_months =
  case price_period when 'month' then 1 when 'year' then 12 end;

-- Replaced by billing_interval_months.
alter table public.contracts drop column price_period;
