create table if not exists public.recipe_submissions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  emoji text not null default '🍰',
  prep_time integer not null check (prep_time > 0),
  difficulty text not null,
  servings integer not null check (servings > 0),
  ingredients jsonb not null check (jsonb_typeof(ingredients) = 'array'),
  steps jsonb not null check (jsonb_typeof(steps) = 'array'),
  allergens jsonb not null default '[]'::jsonb check (jsonb_typeof(allergens) = 'array'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.recipe_submissions enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "Public can submit pending recipes" on public.recipe_submissions;
create policy "Public can submit pending recipes"
on public.recipe_submissions for insert
to anon, authenticated
with check (status = 'pending');

drop policy if exists "Public can read approved recipes" on public.recipe_submissions;
create policy "Public can read approved recipes"
on public.recipe_submissions for select
to anon, authenticated
using (status = 'approved');

drop policy if exists "Users can read own admin status" on public.admin_users;
create policy "Users can read own admin status"
on public.admin_users for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Admins can read all submissions" on public.recipe_submissions;
create policy "Admins can read all submissions"
on public.recipe_submissions for select
to authenticated
using (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can review submissions" on public.recipe_submissions;
create policy "Admins can review submissions"
on public.recipe_submissions for update
to authenticated
using (exists (select 1 from public.admin_users where user_id = auth.uid()))
with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

grant select, insert on public.recipe_submissions to anon;
grant select, insert on public.recipe_submissions to authenticated;
grant update (status, reviewed_at) on public.recipe_submissions to authenticated;

revoke all on public.admin_users from anon;
revoke all on public.admin_users from authenticated;
grant select on public.admin_users to authenticated;

insert into public.admin_users (user_id)
select id from auth.users where email = 'alec.122428@gmail.com'
on conflict (user_id) do nothing;
