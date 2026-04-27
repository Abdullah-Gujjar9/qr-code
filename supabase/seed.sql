insert into public.stickers (token)
values
  ('AB12XY9'),
  ('CAR7M9X2'),
  ('SAFE24K8'),
  ('VHG7P91'),
  ('PARK8A2Q'),
  ('HELP6T3Z'),
  ('ROAD9K4M'),
  ('TAG5N8C2'),
  ('AUTO3Q7L'),
  ('DRIVE6P5'),
  ('CALM2R8V'),
  ('GUARD4X6')
on conflict (token) do nothing;
