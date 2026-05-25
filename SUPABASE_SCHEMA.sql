-- ==========================================
-- TECHWORSH LMS - HYBRID IDEMPOTENT SUPABASE SCHEMA
-- Place this code directly into the Supabase SQL Editor.
-- ==========================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (Linked to auth.users)
create table if not exists public.profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    email text unique not null,
    name text,
    role text default 'student',
    college text,
    branch text,
    year text,
    phone text,
    github text,
    linkedin text,
    xp integer default 0,
    streak integer default 0,
    last_login timestamp with time zone,
    created_at timestamp with time zone default now()
);

-- Upgrade Profiles table columns if pre-existing
alter table public.profiles add column if not exists role text default 'student';
alter table public.profiles add column if not exists college text;
alter table public.profiles add column if not exists branch text;
alter table public.profiles add column if not exists year text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists github text;
alter table public.profiles add column if not exists linkedin text;
alter table public.profiles add column if not exists xp integer default 0;
alter table public.profiles add column if not exists streak integer default 0;

-- Enable RLS on Profiles
alter table public.profiles enable row level security;
drop policy if exists "Permissive profiles policy" on public.profiles;
create policy "Permissive profiles policy" on public.profiles for all using (true) with check (true);

-- 2. TRIGGER TO AUTO-REPLICATE SIGNUPS FROM AUTH.USERS
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, email, name, role, college, branch, year, phone, xp, streak)
    values (
        new.id,
        new.email,
        coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
        coalesce(new.raw_user_meta_data->>'role', 'student'),
        new.raw_user_meta_data->>'college',
        new.raw_user_meta_data->>'branch',
        new.raw_user_meta_data->>'year',
        new.raw_user_meta_data->>'phone',
        0,
        0
    )
    on conflict (id) do update set
        email = excluded.email,
        name = coalesce(excluded.name, public.profiles.name),
        college = coalesce(excluded.college, public.profiles.college),
        branch = coalesce(excluded.branch, public.profiles.branch),
        year = coalesce(excluded.year, public.profiles.year),
        phone = coalesce(excluded.phone, public.profiles.phone);
    return new;
end;
$$ language plpgsql security definer;

-- Bind trigger to auth.users signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();


-- 3. COURSES TABLE
create table if not exists public.courses (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    description text,
    thumbnail text,
    price numeric default 0,
    level text,
    instructor text,
    duration text,
    created_at timestamp with time zone default now()
);

-- Upgrade courses table columns & defaults if pre-existing
alter table public.courses alter column id set default gen_random_uuid();
alter table public.courses add column if not exists price numeric default 0;
alter table public.courses add column if not exists level text;
alter table public.courses add column if not exists instructor text;
alter table public.courses add column if not exists duration text;

alter table public.courses enable row level security;
drop policy if exists "Permissive courses policy" on public.courses;
create policy "Permissive courses policy" on public.courses for all using (true) with check (true);


-- 4. MODULES TABLE
create table if not exists public.modules (
    id uuid default gen_random_uuid() primary key,
    course_id uuid references public.courses(id) on delete cascade,
    title text not null,
    order_index integer default 1
);

alter table public.modules alter column id set default gen_random_uuid();
alter table public.modules add column if not exists order_index integer default 1;

alter table public.modules enable row level security;
drop policy if exists "Permissive modules policy" on public.modules;
create policy "Permissive modules policy" on public.modules for all using (true) with check (true);


-- 5. LESSONS TABLE
create table if not exists public.lessons (
    id uuid default gen_random_uuid() primary key,
    module_id uuid references public.modules(id) on delete cascade,
    course_id uuid references public.courses(id) on delete cascade,
    title text not null,
    video_url text,
    duration text,
    notes_url text,
    order_index integer default 1
);

alter table public.lessons alter column id set default gen_random_uuid();
alter table public.lessons add column if not exists video_url text;
alter table public.lessons add column if not exists notes_url text;
alter table public.lessons add column if not exists order_index integer default 1;

alter table public.lessons enable row level security;
drop policy if exists "Permissive lessons policy" on public.lessons;
create policy "Permissive lessons policy" on public.lessons for all using (true) with check (true);


-- 6. ENROLLMENTS TABLE
create table if not exists public.enrollments (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade,
    course_id uuid references public.courses(id) on delete cascade,
    completed_lessons text[] default '{}',
    enrolled_at timestamp with time zone default now(),
    unique(user_id, course_id)
);

alter table public.enrollments alter column id set default gen_random_uuid();
alter table public.enrollments add column if not exists completed_lessons text[] default '{}';

alter table public.enrollments enable row level security;
drop policy if exists "Permissive enrollments policy" on public.enrollments;
create policy "Permissive enrollments policy" on public.enrollments for all using (true) with check (true);


-- 7. INTERNSHIPS TABLE
create table if not exists public.internships (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade unique,
    level integer default 1,
    github_url text,
    live_url text,
    status text default 'pending',
    feedback text,
    updated_at timestamp with time zone default now()
);

alter table public.internships alter column id set default gen_random_uuid();
alter table public.internships add column if not exists level integer default 1;
alter table public.internships add column if not exists github_url text;
alter table public.internships add column if not exists live_url text;
alter table public.internships add column if not exists status text default 'pending';

alter table public.internships enable row level security;
drop policy if exists "Permissive internships policy" on public.internships;
create policy "Permissive internships policy" on public.internships for all using (true) with check (true);


-- 8. GIVEAWAYS TABLE
create table if not exists public.giveaways (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    prize text,
    countdown timestamp with time zone,
    participants text[] default '{}',
    winner text,
    created_at timestamp with time zone default now()
);

-- Upgrade giveaways table columns if pre-existing
alter table public.giveaways alter column id set default gen_random_uuid();
alter table public.giveaways add column if not exists prize text;
alter table public.giveaways add column if not exists countdown timestamp with time zone;
alter table public.giveaways add column if not exists participants text[] default '{}';
alter table public.giveaways add column if not exists winner text;

alter table public.giveaways enable row level security;
drop policy if exists "Permissive giveaways policy" on public.giveaways;
create policy "Permissive giveaways policy" on public.giveaways for all using (true) with check (true);


-- 9. CERTIFICATES TABLE
create table if not exists public.certificates (
    id uuid default gen_random_uuid() primary key,
    certificate_id text unique not null,
    user_id uuid references public.profiles(id) on delete cascade,
    course_id uuid references public.courses(id) on delete cascade,
    issue_date text not null,
    unique(user_id, course_id)
);

alter table public.certificates alter column id set default gen_random_uuid();
alter table public.certificates add column if not exists certificate_id text;
alter table public.certificates add column if not exists issue_date text;

alter table public.certificates enable row level security;
drop policy if exists "Permissive certificates policy" on public.certificates;
create policy "Permissive certificates policy" on public.certificates for all using (true) with check (true);


-- ==========================================
-- 10. INSERTING SEED BOOTCAMP COURSES (Safe Insert)
-- ==========================================
insert into public.courses (title, description, thumbnail, price, level, instructor, duration)
values 
('Full-Stack Web Boot Camp', 'Master React, Custom Responsive CSS structures, Node.js and complete PostgreSQL database integrations from absolute scratch.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80', 0, 'Intermediate', 'Siva Naik M', '45 Hours'),
('Advanced UI/UX Glassmorphism Designing', 'Build modern premium web layouts using curated harmonious color palettes, gradient borders, and responsive grid patterns.', 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80', 0, 'Advanced', 'Rukesh Gantla', '15 Hours'),
('Dynamic React & Context API Architectures', 'Dive deep into functional state hooks, global custom state providers, async database rehydration, and Vite build environments.', 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&q=80', 0, 'Beginner', 'Siva Naik M', '20 Hours')
on conflict do nothing;


-- ==========================================
-- 11. INSERTING SEED GIVEAWAY COUNTDOWN (Safe Insert)
-- ==========================================
insert into public.giveaways (title, prize, countdown, participants)
values 
('Premium Full-Stack Seat Slot Drawing', '100% Free Lifetime Full-Stack Web Boot Camp Entry Token', now() + interval '3 days', '{}')
on conflict do nothing;
