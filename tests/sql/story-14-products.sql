-- 1.  checks database connection
SELECT current_database();

-- 2. Table and columns exist
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'products';

-- 2. Row count (must match the number of products in the shop)
SELECT COUNT(*) FROM products;

-- 3. See all data
SELECT * FROM products ORDER BY id;

-- 4. No duplicate names (expected: no rows)
SELECT name, COUNT(*) FROM products GROUP BY name HAVING COUNT(*) > 1;

-- 5.  No missing or invalid values (expected: no rows)
SELECT * FROM products WHERE name IS NULL OR price IS NULL OR price <= 0;