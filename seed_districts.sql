INSERT INTO "Category" (name, slug, description, color, "order", "isActive") VALUES
('Merkez', 'merkez', 'Bolu Merkez haberleri', '#c0001e', 10, true),
('Gerede', 'gerede', 'Gerede haberleri', '#c0001e', 11, true),
('Mengen', 'mengen', 'Mengen haberleri', '#c0001e', 12, true),
('Mudurnu', 'mudurnu', 'Mudurnu haberleri', '#c0001e', 13, true),
('Göynük', 'goynuk', 'Göynük haberleri', '#c0001e', 14, true),
('Yeniçağa', 'yenicaga', 'Yeniçağa haberleri', '#c0001e', 15, true),
('Dörtdivan', 'dortdivan', 'Dörtdivan haberleri', '#c0001e', 16, true),
('Seben', 'seben', 'seben', '#c0001e', 17, true),
('Kıbrıscık', 'kibriscik', 'Kıbrıscık haberleri', '#c0001e', 18, true)
ON CONFLICT (slug) DO NOTHING;
