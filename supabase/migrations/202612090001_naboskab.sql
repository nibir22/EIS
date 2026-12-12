begin;

create table public.naboskab_profiles (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80)
);

create table public.naboskab_tools (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.naboskab_profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  category text not null check (category in ('DIY', 'Garden', 'Cleaning', 'Bicycle', 'Moving')),
  area text not null check (area in ('Odense C', 'Skibhus', 'Bolbro', 'Dalum', 'Hjallese', 'Tarup')),
  summary text not null check (char_length(btrim(summary)) between 1 and 400)
);

create table public.naboskab_loans (
  tool_id uuid primary key references public.naboskab_tools(id) on delete cascade,
  borrower_id uuid not null default auth.uid() references public.naboskab_profiles(id) on delete cascade,
  due_at timestamptz not null default (now() + interval '7 days')
);

create table public.naboskab_messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null default auth.uid() references public.naboskab_profiles(id) on delete cascade,
  recipient_id uuid not null references public.naboskab_profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  sent_at timestamptz not null default now(),
  check (sender_id <> recipient_id)
);

create index naboskab_tools_owner on public.naboskab_tools (owner_id);
create index naboskab_loans_borrower on public.naboskab_loans (borrower_id);
create index naboskab_messages_sender on public.naboskab_messages (sender_id, id);
create index naboskab_messages_recipient on public.naboskab_messages (recipient_id, id);

alter table public.naboskab_profiles enable row level security;
alter table public.naboskab_tools enable row level security;
alter table public.naboskab_loans enable row level security;
alter table public.naboskab_messages enable row level security;

revoke all on public.naboskab_profiles, public.naboskab_tools, public.naboskab_loans,
  public.naboskab_messages from public, anon, authenticated;
grant select on public.naboskab_profiles, public.naboskab_tools, public.naboskab_loans,
  public.naboskab_messages to authenticated;
grant insert (display_name) on public.naboskab_profiles to authenticated;
grant insert (name, category, area, summary) on public.naboskab_tools to authenticated;
grant insert (tool_id), delete on public.naboskab_loans to authenticated;
grant insert (recipient_id, body) on public.naboskab_messages to authenticated;

create policy members_read_profiles on public.naboskab_profiles
  for select to authenticated using (true);
create policy members_create_own_profile on public.naboskab_profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy members_read_tools on public.naboskab_tools
  for select to authenticated using (true);
create policy members_list_own_tools on public.naboskab_tools
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy borrowers_read_own_loans on public.naboskab_loans
  for select to authenticated using (borrower_id = (select auth.uid()));
create policy borrowers_take_other_tools on public.naboskab_loans
  for insert to authenticated with check (
    borrower_id = (select auth.uid()) and exists (
      select 1 from public.naboskab_tools as tool
      where tool.id = naboskab_loans.tool_id and tool.owner_id <> (select auth.uid())
    )
  );
create policy borrowers_return_own_loans on public.naboskab_loans
  for delete to authenticated using (borrower_id = (select auth.uid()));
create policy participants_read_messages on public.naboskab_messages
  for select to authenticated using (
    (select auth.uid()) in (sender_id, recipient_id)
  );
create policy participants_send_as_themselves on public.naboskab_messages
  for insert to authenticated with check (sender_id = (select auth.uid()));


create function public.naboskab_catalog()
returns table (id uuid, owner_id uuid, name text, category text, area text, summary text, unavailable boolean)
language sql stable security definer set search_path = ''
as $$
  select tool.id, tool.owner_id, tool.name, tool.category, tool.area, tool.summary,
    exists (select 1 from public.naboskab_loans as loan where loan.tool_id = tool.id)
  from public.naboskab_tools as tool
  where (select auth.uid()) is not null
  order by tool.name, tool.id;
$$;
revoke all on function public.naboskab_catalog() from public, anon, authenticated;
grant execute on function public.naboskab_catalog() to authenticated;

commit;
