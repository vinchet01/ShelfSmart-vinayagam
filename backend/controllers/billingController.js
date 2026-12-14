
const pool = require('../config/db');

const saveBill = async (req, res) => {
    const { items, bill_type, payment_type } = req.body;

if (!['SALE', 'PURCHASE'].includes(bill_type)) {
    return res.status(400).json({
        message: 'Invalid billing type'
    });
}

if (!['CASH', 'UPI', 'CARD'].includes(payment_type)) {
    return res.status(400).json({
        message: 'Invalid payment type'
    });
}

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: 'Bill must contain at least one product'
        });
    }

    

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Validate quantities and combine duplicate products.
        const quantities = new Map();

        for (const item of items) {
            const sku = Number(item.product_sku);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(sku) ||
                sku <= 0 ||
                !Number.isInteger(quantity) ||
                quantity <= 0
            ) {
                throw new Error('Invalid product or quantity');
            }

            quantities.set(
                sku,
                (quantities.get(sku) || 0) + quantity
            );
        }

        const billItems = [];
        let totalAmount = 0;

        // Lock products while checking and updating stock.
        const sortedItems = [...quantities.entries()]
            .sort((a, b) => a[0] - b[0]);

        for (const [sku, quantity] of sortedItems) {
            
            const productResult = await client.query(
    `SELECT product_sku, product_name,
            selling_price, cost_price, stock_quantity
     FROM products
     WHERE product_sku = $1
     FOR UPDATE`,
    [sku]
);

            if (productResult.rowCount === 0) {
                throw new Error(`Product SKU ${sku} not found`);
            }

            const product = productResult.rows[0];

if (bill_type === 'SALE' && product.stock_quantity < quantity) {
    throw new Error(
        `Insufficient stock for ${product.product_name}. Available: ${product.stock_quantity}`
    );
}

const unitPrice = Number(
    bill_type === 'SALE'
        ? product.selling_price
        : product.cost_price
);            
const itemTotal = unitPrice * quantity;

            totalAmount += itemTotal;

            billItems.push({
                product_sku: sku,
                quantity,
                unit_price: unitPrice
            });
        }

        // Create the bill.
        const billResult = await client.query(
    `INSERT INTO bills
        (bill_type, total_amount, payment_type)
     VALUES ($1, $2, $3)
     RETURNING bill_number, bill_date, total_amount,
               bill_type, payment_type`,
    [bill_type, totalAmount.toFixed(2), payment_type]
);

        const bill = billResult.rows[0];

        // Save bill items and update stock.
        for (const item of billItems) {
            await client.query(
                `INSERT INTO bill_items
                    (bill_number, product_sku, quantity, unit_price)
                 VALUES ($1, $2, $3, $4)`,
                [
                    bill.bill_number,
                    item.product_sku,
                    item.quantity,
                    item.unit_price
                ]
            );

            const stockChange = bill_type === 'SALE'
    ? -item.quantity
    : item.quantity;

await client.query(
    `UPDATE products
     SET stock_quantity = stock_quantity + $1,
         updated_at = NOW()
     WHERE product_sku = $2`,
    [stockChange, item.product_sku]
);

await client.query(
    `INSERT INTO stock_movements
        (product_sku, movement_type, quantity, reference_bill)
     VALUES ($1, $2, $3, $4)`,
    [
        item.product_sku,
        bill_type,
        item.quantity,
        bill.bill_number
    ]
);
        }

        await client.query('COMMIT');

        res.status(201).json({
            message: 'Bill saved successfully',
            bill
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Save bill error:', error.message);

        res.status(400).json({
            message: error.message || 'Failed to save bill'
        });

    } finally {
        client.release();
    }
};


// Fetch saved bills (bill-level information only).
const getPastBills = async (req, res) => {
    try {
        const { type } = req.query;

        if (!['SALE', 'PURCHASE'].includes(type)) {
            return res.status(400).json({
                message: 'Invalid bill type'
            });
        }

        const result = await pool.query(
            `SELECT bill_number, bill_type, bill_date,
                    total_amount, payment_type
             FROM bills
             WHERE bill_type = $1
             ORDER BY bill_date DESC`,
            [type]
        );

        res.status(200).json({
            bills: result.rows
        });

    } catch (error) {
        console.error('Fetch bills error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch bills'
        });
    }
};

const getBillItems = async (req, res) => {
    try {
        const { billNumber } = req.params;

        const result = await pool.query(
            `SELECT
                bi.product_sku,
                p.product_name,
                bi.quantity,
                bi.unit_price,
                (bi.quantity * bi.unit_price) AS item_total
             FROM bill_items bi
             JOIN products p
                ON bi.product_sku = p.product_sku
             WHERE bi.bill_number = $1
             ORDER BY bi.bill_item_id`,
            [billNumber]
        );

        res.status(200).json({
            items: result.rows
        });

    } catch (error) {
        console.error('Get bill items error:', error);
        res.status(500).json({
            message: 'Failed to fetch bill items'
        });
    }
};



module.exports = {
    saveBill,
    getPastBills,
    getBillItems
};
