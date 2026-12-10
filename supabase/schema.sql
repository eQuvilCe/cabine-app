-- Душевые кабины — база данных.
-- Запустить один раз: Supabase → SQL Editor → вставить весь файл → Run.

-- Каждая запись хранится целиком в data (jsonb), id — тот же, что в приложении.
create table if not exists investors (id bigint primary key, data jsonb not null);
create table if not exists models    (id bigint primary key, data jsonb not null);
create table if not exists entries   (id bigint primary key, data jsonb not null);
create table if not exists settings  (id int primary key default 1, data jsonb not null);

-- Журнал: каждое добавление, правку и удаление. Удалённое остаётся здесь навсегда.
create table if not exists history (
  id     bigserial primary key,
  at     timestamptz not null default now(),
  tbl    text not null,
  op     text not null,          -- INSERT / UPDATE / DELETE
  row_id bigint,
  old    jsonb,                  -- как было
  new    jsonb                   -- как стало
);
create index if not exists history_at on history (at desc);

create or replace function log_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and old.data = new.data then
    return new;
  end if;
  insert into history (tbl, op, row_id, old, new)
  values (
    tg_table_name,
    tg_op,
    case when tg_op = 'DELETE' then old.id else new.id end,
    case when tg_op = 'INSERT' then null else old.data end,
    case when tg_op = 'DELETE' then null else new.data end
  );
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['investors', 'models', 'entries', 'settings'] loop
    execute format('drop trigger if exists log_%1$s on %1$I', t);
    execute format('create trigger log_%1$s after insert or update or delete on %1$I for each row execute function log_change()', t);
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "вошедшие" on %I', t);
    execute format('create policy "вошедшие" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Журнал можно только читать: ни изменить, ни стереть его с сайта нельзя.
alter table history enable row level security;
drop policy if exists "читать" on history;
create policy "читать" on history for select to authenticated using (true);

-- Чтобы у всех обновлялось сразу, без перезагрузки страницы
do $$
begin
  alter publication supabase_realtime add table investors, models, entries, settings;
exception when duplicate_object then null;
end $$;

-- Стартовые данные: модели из прайса, продаж пока нет
insert into settings (id, data) values (1, '{"shop":"Душевые кабины","rate":12900,"overrides":{}}')
on conflict (id) do nothing;

insert into models (id, data) values
  (1, '{"id":1,"investorId":null,"name":"Lemans","variant":"Белый поддон","size":"90/90","note":"Тахорат жомраги бор","img":"cabins/1.jpg","price":240,"cost":null,"stock":5,"sold":0,"revenue":0,"cogs":0}'),
  (2, '{"id":2,"investorId":null,"name":"Lemans","variant":"Чёрный поддон","size":"90/90","note":"Тахорат жомраги бор","img":"cabins/2.jpg","price":240,"cost":null,"stock":0,"sold":0,"revenue":0,"cogs":0}'),
  (3, '{"id":3,"investorId":null,"name":"Lemans","variant":"Чёрный поддон","size":"100/100","note":"Тахорат жомраги бор","img":"cabins/2.jpg","price":250,"cost":null,"stock":0,"sold":0,"revenue":0,"cogs":0}'),
  (4, '{"id":4,"investorId":null,"name":"109G","variant":"","size":"120/80","note":"","img":"cabins/3.jpg","price":400,"cost":null,"stock":15,"sold":0,"revenue":0,"cogs":0}'),
  (5, '{"id":5,"investorId":null,"name":"806HLG","variant":"","size":"90/90","note":"","img":"cabins/4.jpg","price":370,"cost":null,"stock":10,"sold":0,"revenue":0,"cogs":0}'),
  (6, '{"id":6,"investorId":null,"name":"806HLG","variant":"","size":"100/100","note":"","img":"cabins/4.jpg","price":380,"cost":null,"stock":20,"sold":0,"revenue":0,"cogs":0}')
on conflict (id) do nothing;
