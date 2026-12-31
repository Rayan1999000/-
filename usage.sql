-- شغّل الملف ده مرة واحدة في Supabase > SQL Editor علشان التطبيق يعرف المساحة المستخدمة
create or replace function public.kv_usage() returns bigint
language sql security definer set search_path = '' as
$$ select pg_catalog.pg_database_size(pg_catalog.current_database()) $$;
revoke execute on function public.kv_usage() from public, anon;
grant execute on function public.kv_usage() to authenticated;
