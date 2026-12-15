create table products (
product_sku INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
product_name VARCHAR(255) NOT NULL UNIQUE,
cost_price NUMERIC(10,2) NOT NULL CHECK (cost_price >= 0),
selling_price NUMERIC(10,2) NOT NULL CHECK (selling_price >= 0),
product_category VARCHAR(100) NOT NULL,
stock_quantity INTEGER NOT NULL DEFAULT 0
CHECK (stock_quantity >= 0),
low_stock_threshold INTEGER NOT NULL DEFAULT 5
CHECK (low_stock_threshold >= 0),
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW() 
);

select * from products



CREATE TABLE bills (
    bill_number INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bill_type VARCHAR(20) NOT NULL
        CHECK (bill_type IN ('SALE', 'PURCHASE')),
    bill_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    total_amount NUMERIC(10,2) NOT NULL
        CHECK (total_amount >= 0)
);

select * from bills


CREATE TABLE bill_items (
    bill_item_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	
    bill_number INTEGER NOT NULL
        REFERENCES bills(bill_number),
		
    product_sku INTEGER NOT NULL
        REFERENCES products(product_sku),

    quantity INTEGER NOT NULL
        CHECK (quantity > 0),

    unit_price NUMERIC(10,2) NOT NULL
        CHECK (unit_price >= 0),

    UNIQUE (bill_number, product_sku)
);

select * from bill_items;




CREATE TABLE stock_movements (
    movement_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    product_sku INTEGER NOT NULL
        REFERENCES products(product_sku),

    movement_type VARCHAR(20) NOT NULL
        CHECK (
            movement_type IN (
                'PURCHASE',
                'SALE',
                'ADJUSTMENT_IN',
                'ADJUSTMENT_OUT'
            )
        ),

    quantity INTEGER NOT NULL
        CHECK (quantity > 0),

    reference_bill INTEGER
        REFERENCES bills(bill_number),

    reason TEXT,

    movement_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


select * from stock_movements;

CREATE TABLE customer_khata (
    customer_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    amount NUMERIC(10,2) NOT NULL DEFAULT 0
        CHECK (amount >= 0)
);


ALTER TABLE bills
ADD COLUMN payment_type VARCHAR(20) NOT NULL DEFAULT 'CASH'
CHECK (
    payment_type IN (
        'CASH',
        'UPI',
        'CARD',
        'KHATA_BUY',
        'KHATA_PAID'
    )
);

ALTER TABLE bills
ADD COLUMN customer_id INTEGER
REFERENCES customer_khata(customer_id);

select * from bills

ALTER TABLE bill_items
ADD COLUMN unit_cost_price NUMERIC(10,2);


UPDATE bill_items bi
SET unit_cost_price = p.cost_price
FROM products p
WHERE bi.product_sku = p.product_sku;

ALTER TABLE bill_items
ALTER COLUMN unit_cost_price SET NOT NULL;


