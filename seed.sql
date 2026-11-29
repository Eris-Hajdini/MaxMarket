-- Seed initial categories into Cloudflare D1
INSERT OR IGNORE INTO categories (id, name, icon, image, badge, count) VALUES
('kitchen', 'Kuzhina', 'UtensilsCrossed', 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80', NULL, 8),
('storage', 'Organizim & Ruajtje', 'Package', 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80', NULL, 7),
('cleaning', 'Pastrimi', 'Sparkles', 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80', NULL, 4),
('dining', 'Tavolina & Servirje', 'Utensils', 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80', NULL, 5),
('decor', 'Dekori', 'Sparkles', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80', NULL, 5),
('home', 'Shtëpia', 'Lamp', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80', NULL, 6);

-- Seed initial products into Cloudflare D1
INSERT OR IGNORE INTO products (id, sku, name, price, oldPrice, discountBadge, category, stock, image, description, badge, rating, reviews) VALUES
('1', 'KU-0142', 'Set enësh qelqi me kapak druri (5 copë)', 19.90, 24.90, '-20%', 'kitchen', 85, 'https://images.unsplash.com/photo-1584990347449-3995f32a7629?auto=format&fit=crop&w=800&q=80', 'Set enësh qelqi me kapak hermetik druri bambu, rezistente ndaj nxehtësisë dhe të përshtatshme për furrë, mikrovalë dhe frigorifer.', 'Më e Shitura', 4.8, 124),
('2', 'OR-0208', 'Organizues metali për banak me 2 nivele', 24.50, NULL, NULL, 'storage', 64, 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80', 'Organizues metali i zi me dy nivele për erëza, kavanoza dhe aksesorë gatimi në banak apo raft kuzhine.', 'Praktike', 4.8, 86),
('3', 'OR-0317', 'Shportë e thurur për ruajtje', 14.90, NULL, NULL, 'storage', 50, 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=800&q=80', 'Shportë e punuar me thurje natyrale dhe doreza anësore. Ideale për ruajtje, banjo apo dhomën e ndenjes.', 'Trend', 4.7, 72),
('4', 'KU-0512', 'Set pjatash qeramike elegante (16 copë)', 32.00, NULL, NULL, 'dining', 40, 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80', 'Set modern qeramike me pjata, tasa dhe filxhanë me ngjyrë neutrale elegante për çdo tryezë.', 'Koleksion i Ri', 4.9, 62),
('5', 'PA-0105', 'Set shishesh qelqi spërkatëse (3 copë)', 12.99, 16.99, '-24%', 'cleaning', 55, 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80', 'Shishe spërkatëse qelqi të ripërdorshme me mekanizëm cilësor për pastrim ekologjik të shtëpisë.', 'Eko Zgjedhje', 4.8, 37),
('6', 'KU-0312', 'Set tenxheresh inoksi cilësor (4 copë)', 54.99, 79.99, '-31%', 'kitchen', 30, 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80', 'Inoks cilësor 18/10 me shpërndarje uniforme të nxehtësisë për të gjitha llojet e pllakave elektrike dhe induksionit.', 'Premium', 5.0, 83),
('7', 'SH-0091', 'Vazë qeramike dekorative minimaliste', 16.99, NULL, NULL, 'decor', 45, 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80', 'Vazë qeramike me linja minimaliste moderne dhe sipërfaqe të teksturuar për lule natyrale apo degëza dekorative.', 'Dekor', 5.0, 29),
('8', 'SH-0155', 'Pllakë druri për prerje dhe servirje', 18.50, 22.00, '-16%', 'home', 38, 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80', 'Drur i trajtuar me vaj mineral të sigurt për ushqim, e përshtatshme për prerje dhe servirje mezeve.', 'Dru Natyral', 4.9, 44);

-- Seed initial site settings into Cloudflare D1
INSERT OR REPLACE INTO site_settings (key, value) VALUES
('main', '{"topbarText":"Dërgesa në të gjithë Kosovën • Kthime të thjeshta","heroBadge":"Koleksioni i Ri 2026 • MixZone","heroTitle":"Gjithçka thelbësore\\npër një shtëpi","heroHighlight":"me stil","heroSubtitle":"Cilësi e lartë. Praktike. Çmime të volitshme për çdo ditë në shtëpinë tuaj.","heroBtn1":"Eksploro koleksionin","heroBtn2":"Shiko ofertat","heroImage":"https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85","badgeTopEmoji":"✨","badgeTopTitle":"Dizajn Modern","badgeTopSubtitle":"Elegancë & komoditet","badgeBottomEmoji":"⭐️","badgeBottomTitle":"4.9 / 5 Vlerësim","badgeBottomSubtitle":"Nga blerësit tanë"}');
