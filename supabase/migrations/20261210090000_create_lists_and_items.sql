-- Lists and items with ownership enforced by row-level security.
-- Apply to the Supabase project before using list management.

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.touch_updated_at() from public, anon;
grant execute on function public.touch_updated_at() to authenticated;

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lists_name_trimmed check (
    char_length(name) between 1 and 100
    and name = btrim(name)
  )
);

create index lists_user_id_idx on public.lists (user_id);

create trigger lists_touch_updated_at
before update on public.lists
for each row
execute function public.touch_updated_at();

create table public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  text text not null,
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_text_trimmed check (
    char_length(text) between 1 and 500
    and text = btrim(text)
  )
);

create index items_list_id_idx on public.items (list_id);

create trigger items_touch_updated_at
before update on public.items
for each row
execute function public.touch_updated_at();

revoke all on table public.lists from public, anon;
revoke all on table public.items from public, anon;
grant select, insert, update, delete on table public.lists to authenticated;
grant select, insert, update, delete on table public.items to authenticated;

alter table public.lists enable row level security;
alter table public.items enable row level security;

create policy lists_select_own
on public.lists
for select
to authenticated
using (user_id = (select auth.uid()));

create policy lists_insert_own
on public.lists
for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy lists_update_own
on public.lists
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy lists_delete_own
on public.lists
for delete
to authenticated
using (user_id = (select auth.uid()));

create policy items_select_own
on public.items
for select
to authenticated
using (
  exists (
    select 1
    from public.lists
    where lists.id = items.list_id
      and lists.user_id = (select auth.uid())
  )
);

create policy items_insert_own
on public.items
for insert
to authenticated
with check (
  exists (
    select 1
    from public.lists
    where lists.id = items.list_id
      and lists.user_id = (select auth.uid())
  )
);

create policy items_update_own
on public.items
for update
to authenticated
using (
  exists (
    select 1
    from public.lists
    where lists.id = items.list_id
      and lists.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.lists
    where lists.id = items.list_id
      and lists.user_id = (select auth.uid())
  )
);

create policy items_delete_own
on public.items
for delete
to authenticated
using (
  exists (
    select 1
    from public.lists
    where lists.id = items.list_id
      and lists.user_id = (select auth.uid())
  )
);
