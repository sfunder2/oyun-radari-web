-- Başlık anahtarı: "Xbox Series X|S için Oyun" ve "Windows10" biçimleri
-- Sorun: Türkçe Xbox/Windows mağaza adlarındaki baştaki platform öneki ("Xbox One için The Quarry") anahtara giriyor, aynı oyunun diğer mağaza kayıtlarıyla eşleşmiyordu.
-- Yalnız radar_title_key işlevi değişir; tetikleyiciler zaten bu işlevi çağırır. Ardından mevcut satırlar yeniden anahtarlanır
-- (değişiklikler title_key_rekey_log'a yazılır) ve arama tablosu tazelenir. Geri almak için schema-v62-baslik-on-eki-geri-al.sql.

create or replace function public.radar_title_key(name text) returns text
 language sql immutable parallel safe set search_path = '' as $f$
 select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(replace(lower(regexp_replace(normalize(btrim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(coalesce(name,''), '[™®©]', '', 'g'), '^(?:for\s+)?(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?)(?:\s*(?:&|/|\+|,|\||\yve\y|\yand\y|\yund\y|\yile\y)\s*(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?))*(?:\s+(?:edition|version|surumu|sürümü|only))?\s+için\s+', '', 'i'), '[(\[]\s*(?:(?:for\s+)?(?:(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?)|switch)(?:\s*(?:&|/|\+|,|\||\yve\y|\yand\y|\yund\y|\yile\y)\s*(?:(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?)|switch))*(?:\s+(?:edition|version|surumu|sürümü|only))?|game\s+preview|oyun\s+(?:o|ö)n\s+[iİ]zleme|early\s+access)\s*[)\]]', ' ', 'gi'), '\s*(?:[-–—:]\s*|\s+(?=for\s))(?:for\s+)?(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?)(?:\s*(?:&|/|\+|,|\||\yve\y|\yand\y|\yund\y|\yile\y)\s*(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?))*(?:\s+(?:edition|version|surumu|sürümü|only))?\s*$', '', 'i'), '\s+(?:for\s+)?(?:ps\s?[45]|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+one)(?:\s*(?:&|/|\+|,|\||\yve\y|\yand\y|\yund\y|\yile\y)\s*(?:ps\s?[45]|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+one))*(?:\s+(?:edition|version|surumu|sürümü|only))?\s*$', '', 'i'), '\s*(?:[-–—:]\s*|\s+(?=for\s))(?:for\s+)?(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?)(?:\s*(?:&|/|\+|,|\||\yve\y|\yand\y|\yund\y|\yile\y)\s*(?:ps\s?[45](?:\s?pro)?|playstation\s?[45]|xbox\s+series\s+(?:x\s*[|/]\s*s|s\s*[|/]\s*x|x|s)|xbox\s+series|xbox\s+one(?:\s+x)?|xbox\s+xsx|xbox|windows(?:\s*(?:10|11)|\s+pc)?|win|pc|nintendo\s+switch(?:\s*2)?))*(?:\s+(?:edition|version|surumu|sürümü|only))?\s*$', '', 'i'), '\(?\s*PS\s?[45]\s*(?:ve|and|und|&|/|\+|,)?\s*(?:PS\s?[45])?\s*\)?', ' ', 'gi'), '\s+', ' ', 'gi'), '[\s\-–—:]+$', '', 'i')), NFKD), '[\u0300-\u036f]', '', 'g')), 'ı', 'i'), '[^a-z0-9]+', ' ', 'gi'), '\y(?:standard|standart|edition|surum|digital|dijital)\y', ' ', 'gi'), '\s+', ' ', 'gi'), '^\s+|\s+$', '', 'gi'), '^(.+\S) enhanced$', '\1', 'i')
$f$;

create table if not exists public.title_key_rekey_log (
 src text not null,
 id text not null,
 old_key text,
 new_key text not null,
 at timestamptz not null default now()
);
alter table public.title_key_rekey_log enable row level security;
revoke all on public.title_key_rekey_log from public, anon, authenticated;

begin;
set local statement_timeout = '300s';
create temp table _rk on commit drop as
 select 'store_offers'::text src, o.platform||':'||o.store_id id, o.title_key old_key, public.radar_title_key(o.name) new_key
   from public.store_offers o
  where o.name is not null
    and not exists (select 1 from radar_ops.match_overrides m where m.platform = o.platform and m.store_id = o.store_id)
 union all
 select 'ps_products', p.id, p.title_key, public.radar_title_key(p.name)
   from public.ps_products p
  where p.name is not null
    and not exists (select 1 from radar_ops.match_overrides m where m.platform = 'playstation' and m.store_id = p.id)
 union all
 select 'upcoming_games', u.id::text, u.title_key, public.radar_title_key(u.name)
   from public.upcoming_games u where u.name is not null;
delete from _rk where old_key is not distinct from new_key;
insert into public.title_key_rekey_log (src, id, old_key, new_key) select src, id, old_key, new_key from _rk;

update public.store_offers o set title_key = r.new_key from _rk r
 where r.src = 'store_offers' and o.platform = split_part(r.id, ':', 1) and o.store_id = substr(r.id, strpos(r.id, ':') + 1);
update public.ps_products p set title_key = r.new_key from _rk r where r.src = 'ps_products' and p.id = r.id;
update public.upcoming_games u set title_key = r.new_key from _rk r where r.src = 'upcoming_games' and u.id::text = r.id;

commit;

set statement_timeout = '180s';
select public.refresh_search_keys();
delete from public.search_cache;
