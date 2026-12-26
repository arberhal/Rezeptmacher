-- Rezeptmacher: Rezepte mit Versionen, Zutaten, Produkten und Preisen.
-- Lesen darf jeder, ändern nur, wer in "editors" steht.

create table editors (
  user_id uuid primary key references auth.users on delete cascade
);
alter table editors enable row level security;

create function is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.editors where user_id = auth.uid())
$$;

create table recipes (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  category text
);

create table recipe_versions (
  id bigint generated always as identity primary key,
  recipe_id bigint not null references recipes on delete cascade,
  version int not null check (version > 0),
  note text,
  info text[] not null default '{}',
  steps text[] not null default '{}',
  hints text[] not null default '{}',
  nutrition jsonb,
  photo_path text,
  video_url text,
  created_at timestamptz not null default now(),
  unique (recipe_id, version)
);

create table ingredients (
  id bigint generated always as identity primary key,
  name text not null unique,
  photo_path text
);

create table version_ingredients (
  version_id bigint not null references recipe_versions on delete cascade,
  position int not null,
  ingredient_id bigint not null references ingredients,
  amount numeric check (amount > 0),
  unit text,
  label text not null, -- so wie es im Rezept steht
  primary key (version_id, position)
);

create table products (
  id bigint generated always as identity primary key,
  ingredient_id bigint not null references ingredients,
  store text not null,
  name text not null,
  package_amount numeric not null check (package_amount > 0),
  package_unit text not null,
  photo_path text
);

create table prices (
  id bigint generated always as identity primary key,
  product_id bigint not null references products on delete cascade,
  price_chf numeric(8, 2) not null check (price_chf >= 0),
  seen_on date not null default current_date
);

do $$
declare t text;
begin
  foreach t in array array['recipes', 'recipe_versions', 'ingredients', 'version_ingredients', 'products', 'prices'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "lesen" on %I for select using (true)', t);
    execute format('create policy "schreiben" on %I for all to authenticated using (is_editor()) with check (is_editor())', t);
    execute format('grant select on %I to anon, authenticated', t);
    execute format('grant insert, update, delete on %I to authenticated', t);
  end loop;
end $$;

-- Fotos: öffentlich abrufbar, Hochladen nur für Editoren.
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);
create policy "fotos verwalten" on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and public.is_editor())
  with check (bucket_id = 'fotos' and public.is_editor());
