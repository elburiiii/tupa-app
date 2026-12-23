-- handle_new_user only runs from the sign-up trigger. Triggers don't need these
-- grants, so nobody should be able to call it through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
