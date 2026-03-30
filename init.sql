$sqlI = "CREATE TABLE IF NOT EXISTS inventory (id SERIAL PRIMARY KEY, available INTEGER, product_id UUID);
INSERT INTO inventory (available, product_id) VALUES 
(100, 'e01f2001-9c0b-4ef8-bb6d-6bb9bd380a01');"

