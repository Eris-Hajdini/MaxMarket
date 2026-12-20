CREATE TRIGGER IF NOT EXISTS orders_validate_inventory
BEFORE INSERT ON orders
BEGIN
  SELECT CASE
    WHEN json_valid(NEW.items) = 0 OR json_type(NEW.items) != 'array'
    THEN RAISE(ABORT, 'Invalid order items')
  END;

  SELECT CASE
    WHEN EXISTS (
      SELECT 1
      FROM json_each(NEW.items) AS item
      LEFT JOIN products AS product
        ON product.id = json_extract(item.value, '$.id')
      WHERE product.id IS NULL
        OR CAST(json_extract(item.value, '$.quantity') AS INTEGER) < 1
        OR product.stock < CAST(json_extract(item.value, '$.quantity') AS INTEGER)
    )
    THEN RAISE(ABORT, 'Insufficient stock or unavailable product')
  END;
END;

CREATE TRIGGER IF NOT EXISTS orders_reserve_inventory
AFTER INSERT ON orders
BEGIN
  UPDATE products
  SET stock = stock - (
    SELECT SUM(CAST(json_extract(item.value, '$.quantity') AS INTEGER))
    FROM json_each(NEW.items) AS item
    WHERE json_extract(item.value, '$.id') = products.id
  )
  WHERE id IN (
    SELECT json_extract(item.value, '$.id')
    FROM json_each(NEW.items) AS item
  );
END;

CREATE TRIGGER IF NOT EXISTS deleted_orders_restore_inventory
AFTER DELETE ON orders
WHEN OLD.status != 'cancelled'
BEGIN
  UPDATE products
  SET stock = stock + (
    SELECT SUM(CAST(json_extract(item.value, '$.quantity') AS INTEGER))
    FROM json_each(OLD.items) AS item
    WHERE json_extract(item.value, '$.id') = products.id
  )
  WHERE id IN (
    SELECT json_extract(item.value, '$.id')
    FROM json_each(OLD.items) AS item
  );
END;
