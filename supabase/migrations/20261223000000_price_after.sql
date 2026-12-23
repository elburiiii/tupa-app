-- The price that applies after end_date (campaign or free trial ending), in the
-- same period as price_amount. Null when unknown or unchanged.
alter table public.contracts
  add column price_after_amount numeric(10,2) check (price_after_amount >= 0);
