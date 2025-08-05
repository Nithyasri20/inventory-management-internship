-- Update product table to use stock instead of quantity
ALTER TABLE product 
    DROP COLUMN quantity,
    CHANGE COLUMN stock stock INT NOT NULL DEFAULT 0;

-- Add unique constraint on product name
ALTER TABLE product 
    ADD CONSTRAINT UK_product_name UNIQUE (name);
