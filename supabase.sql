-- Supabase SQL schema + seed data for VoyageX (inferred from app.js)
-- Enables pgcrypto for UUID generation
create extension if not exists pgcrypto;

-- Destinations table
create table if not exists destinations (
  id integer primary key,
  city text not null unique,
  region text,
  emoji text,
  price integer,
  duration text,
  description text,
  created_at timestamptz default now()
);

-- Buses table
create table if not exists buses (
  id integer primary key,
  name text not null,
  type text,
  seats integer,
  available integer,
  price integer,
  departs text,
  arrives text,
  duration text,
  rating numeric(3,2),
  amenities jsonb,
  created_at timestamptz default now()
);

-- Bookings
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  pnr text unique,
  bus_id integer references buses(id) on delete set null,
  origin text,
  destination text,
  travel_date date,
  seats text[],
  passengers_count integer,
  base_price integer,
  convenience_fee integer,
  gst integer,
  discount integer,
  total integer,
  pay_method text,
  created_at timestamptz default now()
);

-- Passengers linked to a booking
create table if not exists passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  seat_label text,
  first_name text,
  last_name text,
  age integer,
  gender text,
  phone text,
  email text,
  created_at timestamptz default now()
);

-- Payments
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  amount integer,
  method text,
  status text default 'completed',
  paid_at timestamptz default now()
);

-- Contact messages
create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  subject text,
  message text,
  status text default 'open',
  created_at timestamptz default now()
);

-- Itineraries and items (optional, can be associated with a booking)
create table if not exists itineraries (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete set null,
  title text,
  owner_email text,
  created_at timestamptz default now()
);

create table if not exists itinerary_items (
  id uuid primary key default gen_random_uuid(),
  itinerary_id uuid references itineraries(id) on delete cascade,
  position integer,
  city text,
  travel_date date,
  nights integer,
  notes text
);

-- Indexes for common lookups
create index if not exists idx_bookings_pnr on bookings(pnr);
create index if not exists idx_bookings_bus on bookings(bus_id);
create index if not exists idx_passengers_booking on passengers(booking_id);

-- =====================
-- Seed data (from app.js)
-- =====================

-- Destinations
insert into destinations (id, city, region, emoji, price, duration, description) values
  (1,'Mumbai','maharashtra','🌆',250,'3h 30m','City of Dreams') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (2,'Pune','maharashtra','🏛️',320,'4h','Oxford of the East') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (3,'Nashik','maharashtra','🍇',280,'3h','Wine Capital of India') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (4,'Nagpur','maharashtra','🍊',680,'8h','Orange City') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (5,'Aurangabad','maharashtra','🏯',450,'6h','City of Gates') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (6,'Kolhapur','maharashtra','🎭',380,'5h','The Kolhapuri Capital') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (7,'Goa','goa','🏖️',780,'9h','Pearl of the Orient') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (8,'Bangalore','south','🌿',920,'11h','Garden City') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (9,'Chennai','south','🌊',1100,'14h','Gateway of the South') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (10,'Hyderabad','south','💎',850,'10h','City of Pearls') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (11,'Delhi','north','🕌',1500,'22h','Heart of India') on conflict (id) do nothing;
insert into destinations (id, city, region, emoji, price, duration, description) values
  (12,'Jaipur','north','🏰',1350,'20h','Pink City') on conflict (id) do nothing;

-- Buses
insert into buses (id, name, type, seats, available, price, departs, arrives, duration, rating, amenities) values
  (1,'Maharashtra Express','ac',36,22,350,'06:00','09:30','3h 30m',4.8, '[]'::jsonb) on conflict (id) do nothing;
insert into buses (id, name, type, seats, available, price, departs, arrives, duration, rating, amenities) values
  (2,'Deccan Queen Travels','ac',40,8,280,'08:30','12:00','3h 30m',4.5, '[]'::jsonb) on conflict (id) do nothing;
insert into buses (id, name, type, seats, available, price, departs, arrives, duration, rating, amenities) values
  (3,'Sahyadri Sleeper','sleeper',30,15,520,'22:00','01:30','3h 30m',4.7, '[]'::jsonb) on conflict (id) do nothing;
insert into buses (id, name, type, seats, available, price, departs, arrives, duration, rating, amenities) values
  (4,'VoyageX Premium','ac',28,5,680,'07:00','10:30','3h 30m',4.9, '[]'::jsonb) on conflict (id) do nothing;
insert into buses (id, name, type, seats, available, price, departs, arrives, duration, rating, amenities) values
  (5,'Budget Rider','non-ac',50,40,150,'05:30','09:00','3h 30m',3.9, '[]'::jsonb) on conflict (id) do nothing;
insert into buses (id, name, type, seats, available, price, departs, arrives, duration, rating, amenities) values
  (6,'Konkan Cruiser','sleeper',24,12,450,'23:00','02:30','3h 30m',4.6, '[]'::jsonb) on conflict (id) do nothing;

-- Note: amenities were an array in the app; you can update rows with JSON arrays like:
-- update buses set amenities = '["AC","WiFi","USB Charging","Water Bottle"]' where id = 1;

-- Example: Insert a sample booking and passengers (optional seed)
-- insert into bookings (pnr, bus_id, origin, destination, travel_date, seats, passengers_count, base_price, convenience_fee, gst, discount, total, pay_method)
-- values ('VXABC123', 4, 'Mumbai', 'Pune', '2026-04-21', ARRAY['1A','1B'], 2, 1360, 68, 163, 272, 1319, 'upi');

-- insert into passengers (booking_id, seat_label, first_name, last_name, age, gender, phone, email)
-- values ((select id from bookings where pnr='VXABC123'), '1A', 'Amit', 'Kumar', 30, 'Male', '+919876543210', 'amit@example.com');

-- Contact message example
-- insert into contacts (name, email, subject, message) values ('Test User','test@example.com','Feedback','Great app!');

-- End of script
