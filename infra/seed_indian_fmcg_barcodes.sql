-- ============================================================
-- Vyapro — Indian FMCG Starter Barcodes & Standard MRPs
-- Paste into Supabase -> SQL Editor -> New query -> Run
-- ============================================================

insert into public.global_barcodes (barcode, name, brand, hsn_code, gst_rate_percent, price_paise, sale_unit)
values
  ('8901719134852', 'Parle-G (90g)', 'Parle', '1905', 18, 1000, 'pkt'),
  ('8901719101014', 'Parle-G Gold Biscuits (100g)', 'Parle', '1905', 18, 1000, 'pkt'),
  ('8901058851290', 'Maggi 2-Min Noodles (70g)', 'Nestle', '1902', 18, 1400, 'pkt'),
  ('8901725121112', 'Aashirvaad Shudh Atta (5kg)', 'Aashirvaad', '1101', 0, 24500, 'pkt'),
  ('8906007280115', 'Fortune Mustard Oil (1L)', 'Fortune', '1514', 5, 16500, 'pcs'),
  ('8901262150112', 'Amul Taaza Milk (500ml)', 'Amul', '0401', 0, 2800, 'pkt'),
  ('8901262010010', 'Amul Pasteurised Butter (100g)', 'Amul', '0405', 12, 6000, 'pkt'),
  ('8901262010324', 'Amul Pure Desi Ghee (500ml)', 'Amul', '0405', 12, 32500, 'pcs'),
  ('8904043900018', 'Tata Iodized Salt (1kg)', 'Tata', '2501', 0, 2800, 'pkt'),
  ('8901052000106', 'Tata Tea Gold (250g)', 'Tata Tea', '0902', 5, 16000, 'pkt'),
  ('5449000000996', 'Coca-Cola Soft Drink (750ml)', 'Coca-Cola', '2202', 28, 4000, 'pcs'),
  ('8901396311003', 'Dettol Original Soap (125g)', 'Dettol', '3401', 18, 4200, 'pcs'),
  ('8901030702105', 'Surf Excel Easy Wash (1kg)', 'HUL', '3402', 18, 14500, 'pkt'),
  ('8901314010018', 'Colgate Strong Teeth (150g)', 'Colgate', '3306', 18, 9900, 'pcs'),
  ('8904063200105', 'Haldiram Aloo Bhujia (200g)', 'Haldiram', '2106', 12, 5500, 'pkt'),
  ('8901537000121', 'India Gate Basmati Rice (1kg)', 'India Gate', '1006', 0, 9500, 'pkt'),
  ('8901088121011', 'Saffola Gold Oil (1L)', 'Saffola', '1512', 5, 19000, 'pcs'),
  ('8904043901015', 'Tata Sampann Toor Dal (1kg)', 'Tata Sampann', '0713', 5, 16500, 'pkt')
on conflict (barcode) do update
set price_paise = excluded.price_paise,
    name = excluded.name;
