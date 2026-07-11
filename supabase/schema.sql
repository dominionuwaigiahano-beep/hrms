-- HRMS Supabase schema
-- Run this in: Supabase Dashboard -> SQL Editor -> New query -> paste all -> Run

-- ============================================================
-- 1. PROPERTIES TABLE
-- ============================================================
create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  location text not null,
  type text default 'Rental',
  price numeric,
  bedrooms int,
  bathrooms int,
  description text,
  images jsonb not null default '[]',   -- [{ "url": "...", "path": "..." }, ...]
  agent_id uuid not null references auth.users(id) on delete cascade,
  agent_name text,
  created_at timestamptz not null default now()
);

alter table properties enable row level security;

-- Anyone (including anonymous visitors) can browse listings.
create policy "Public can read properties"
  on properties for select
  using (true);

-- Only a signed-in agent can create a listing, and only under their own agent_id.
create policy "Agents can insert their own properties"
  on properties for insert
  with check (auth.uid() = agent_id);

-- Only the owning agent can edit or delete their own listing.
create policy "Agents can update their own properties"
  on properties for update
  using (auth.uid() = agent_id);

create policy "Agents can delete their own properties"
  on properties for delete
  using (auth.uid() = agent_id);

-- ============================================================
-- 2. ENQUIRIES TABLE
-- ============================================================
create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete set null,
  property_title text,
  agent_id uuid references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table enquiries enable row level security;

-- Prospective tenants are not authenticated, so anyone can submit an enquiry.
create policy "Anyone can submit an enquiry"
  on enquiries for insert
  with check (true);

-- Only the agent the enquiry is addressed to can read it.
create policy "Agents can read their own enquiries"
  on enquiries for select
  using (auth.uid() = agent_id);

create policy "Agents can update their own enquiries"
  on enquiries for update
  using (auth.uid() = agent_id);

create policy "Agents can delete their own enquiries"
  on enquiries for delete
  using (auth.uid() = agent_id);

-- ============================================================
-- 3. STORAGE BUCKET FOR PROPERTY PHOTOS
-- ============================================================
-- Run this part too — creates a public bucket named "property-images".
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

-- Anyone can view property photos (public browsing).
create policy "Public can view property images"
  on storage.objects for select
  using (bucket_id = 'property-images');

-- Only a signed-in agent can upload, and only into a folder that starts
-- with their own user id: {agent_id}/{property_id}/{filename}
create policy "Agents can upload their own property images"
  on storage.objects for insert
  with check (
    bucket_id = 'property-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Only the owning agent can delete their own uploaded images.
create policy "Agents can delete their own property images"
  on storage.objects for delete
  using (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
