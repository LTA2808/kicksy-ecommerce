-- Fictional educational DEMO listings only. Safe to re-run: existing rows are not updated.
insert into public.products (
  id, slug, sku, name, brand, size_eu, condition_grade, defects, description,
  price_vnd, status, is_published, is_demo
)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'court-shift-low',
    'KICKSY-DEMO-001',
    'Court Shift Low',
    'Demo Brand A',
    39,
    'Good',
    'Illustrative sample copy: light creasing and outsole wear. Fictional text; no physical shoe was inspected.',
    'A fictional court-inspired sample listing for the KICKSY university project.',
    1700000,
    'available',
    true,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'trackline-runner',
    'KICKSY-DEMO-002',
    'Trackline Runner',
    'Demo Brand B',
    42,
    'Like New',
    'Illustrative sample copy: minimal visible wear. Fictional text; no physical item was checked.',
    'A fictional everyday runner sample listing created for a university demo.',
    2100000,
    'available',
    true,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'after-hours-high',
    'KICKSY-DEMO-003',
    'After Hours High',
    'Demo Brand C',
    38,
    'Fair',
    'Illustrative sample copy: creasing and visible sole wear. Fictional text, not an inspected pair.',
    'A fictional high-top sample listing; its reserved status exists only to demonstrate the demo cart.',
    1300000,
    'reserved',
    true,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'everyday-pace',
    'KICKSY-DEMO-004',
    'Everyday Pace',
    'Demo Brand A',
    41,
    'Good',
    'Illustrative sample copy: light upper creasing. Fictional example text, not an assessment of an actual pair.',
    'A fictional everyday low-top sample listing for the KICKSY university project.',
    1800000,
    'available',
    true,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'city-loop-classic',
    'KICKSY-DEMO-005',
    'City Loop Classic',
    'Demo Brand D',
    37,
    'Like New',
    'Illustrative sample copy: no notable wear shown in this fictional example. No physical pair has been inspected.',
    'A fictional classic low-top sample listing used to demonstrate the KICKSY catalog.',
    2275000,
    'available',
    true,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'night-route-runner',
    'KICKSY-DEMO-006',
    'Night Route Runner',
    'Demo Brand B',
    43,
    'Fair',
    'Illustrative sample copy: visible creasing and outsole wear. Fictional description; no real product was inspected.',
    'A fictional street runner sample listing for the KICKSY university project.',
    1150000,
    'available',
    true,
    true
  )
on conflict do nothing;

insert into public.product_images (product_id, image_url, sort_order)
select products.id, images.image_url, images.sort_order
from (
  values
    ('11111111-1111-4111-8111-111111111101', 'court-shift-low', 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=85', 0),
    ('11111111-1111-4111-8111-111111111101', 'court-shift-low', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85', 1),
    ('11111111-1111-4111-8111-111111111101', 'court-shift-low', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85', 2),
    ('11111111-1111-4111-8111-111111111102', 'trackline-runner', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85', 0),
    ('11111111-1111-4111-8111-111111111102', 'trackline-runner', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85', 1),
    ('11111111-1111-4111-8111-111111111102', 'trackline-runner', 'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=1200&q=85', 2),
    ('11111111-1111-4111-8111-111111111103', 'after-hours-high', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85', 0),
    ('11111111-1111-4111-8111-111111111103', 'after-hours-high', 'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=1200&q=85', 1),
    ('11111111-1111-4111-8111-111111111103', 'after-hours-high', 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=85', 2),
    ('11111111-1111-4111-8111-111111111104', 'everyday-pace', 'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=1200&q=85', 0),
    ('11111111-1111-4111-8111-111111111104', 'everyday-pace', 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=85', 1),
    ('11111111-1111-4111-8111-111111111104', 'everyday-pace', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85', 2),
    ('11111111-1111-4111-8111-111111111105', 'city-loop-classic', 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=85', 0),
    ('11111111-1111-4111-8111-111111111105', 'city-loop-classic', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85', 1),
    ('11111111-1111-4111-8111-111111111105', 'city-loop-classic', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85', 2),
    ('11111111-1111-4111-8111-111111111106', 'night-route-runner', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85', 0),
    ('11111111-1111-4111-8111-111111111106', 'night-route-runner', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85', 1),
    ('11111111-1111-4111-8111-111111111106', 'night-route-runner', 'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=1200&q=85', 2)
) as images(product_id, slug, image_url, sort_order)
join public.products as products
  on products.id = images.product_id::uuid
  and products.slug = images.slug
  and products.is_demo = true
on conflict do nothing;
