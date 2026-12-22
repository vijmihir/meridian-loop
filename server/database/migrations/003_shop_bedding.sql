-- Two bedding listings for the shop's mattress-size check. Adds rows only, and skips any that already exist.
INSERT INTO meridian_products (id, position, data)
SELECT item.slug, (SELECT COALESCE(MAX(position), -1) FROM meridian_products) + item.n, item.common || jsonb_build_object(
  'slug', item.slug, 'name', item.name, 'price', item.price, 'description', item.description)
FROM (
  SELECT v.*, '{"brandId":"meadow-and-thread","stock":30,"image":"/editorial/weaves.jpg","imageAlt":"Textile study of woven cloth rolls","category":"Bedding","material":"Cotton percale","sizes":["Single","Double","Queen","King"],"care":"Machine wash warm. Tumble dry low or line dry.","currency":"USD","shipping":"Dispatch within five working days.","returns":"Unworn items can be returned within 14 days.","merchantUrl":null,"demo":true}'::jsonb AS common
  FROM (VALUES
    (1, 'percale-fitted-sheet', 'Percale Fitted Sheet', 74, 'A crisp fitted sheet with elastic all the way round and a deep pocket.'),
    (2, 'percale-duvet-cover', 'Percale Duvet Cover', 128, 'A plain duvet cover in cool, matt percale. It closes with buttons.')
  ) AS v(n, slug, name, price, description)
) AS item
WHERE EXISTS (SELECT 1 FROM meridian_companies WHERE id = 'meadow-and-thread')
ON CONFLICT (id) DO NOTHING;
