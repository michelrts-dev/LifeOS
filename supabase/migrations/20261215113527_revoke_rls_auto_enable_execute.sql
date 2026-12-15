-- rls_auto_enable() é uma função de event trigger criada pelo Supabase em projetos novos.
-- O event trigger roda como dono da função; ninguém precisa chamá-la pela API REST.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
