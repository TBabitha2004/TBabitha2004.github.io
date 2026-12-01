-- Initial Supabase schema; run only in your own project.
create table public.categories (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null,
 color text not null default '#6366f1',
 study boolean not null default false,
 unique (user_id,id)
);
create table public.tasks (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 category_id uuid,
 title text not null,
 notes text not null default '',
 due_at timestamptz,
 completed_at timestamptz,
 foreign key (user_id,category_id) references public.categories(user_id,id)
);
alter table public.categories enable row level security;
alter table public.tasks enable row level security;
create policy own_categories on public.categories for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy own_tasks on public.tasks for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
