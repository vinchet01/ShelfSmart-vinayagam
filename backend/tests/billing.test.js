const path = require('path');
const dotenv = require('dotenv');

const envPath = path.resolve(__dirname, '../.env.test');

const result = dotenv.config({
    path: envPath,
    override: true
});

if (result.error) {
    throw new Error('Test environment file not found!');
}

if (process.env.DB_NAME !== 'shelfsmart_test') {
    throw new Error('Tests can only run on shelfsmart_test database!');
}

const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

// Create test products
const createProduct = async (name, stock, price = 100) => {
    const result = await pool.query(
        `INSERT INTO products
            (product_name, cost_price, selling_price,
             product_category, stock_quantity, low_stock_threshold)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING product_sku, product_name, stock_quantity`,
        [name, 50, price, 'Test Category', stock, 5]
    );

    return result.rows[0];
};

describe('ShelfSmart Billing API Tests', () => {

    // Clear test data before every test
    beforeEach(async () => {
        await pool.query(`
            TRUNCATE TABLE
                stock_movements,
                bill_items,
                bills,
                products
            RESTART IDENTITY CASCADE
        `);
    });

    afterAll(async () => {
        await pool.end();
    });

    // TEST 1: Successful bill creation
    test('should save a bill and reduce product stock', async () => {

        const product = await createProduct('Test Mouse', 10, 100);

        const response = await request(app)
            .post('/api/billing/save')
            .send({
                bill_type: 'SALE',
                payment_type: 'CASH',
                items: [
                    {
                        product_sku: product.product_sku,
                        quantity: 3
                    }
                ]
            });

        expect(response.status).toBe(201);
        expect(response.body.message).toBe('Bill saved successfully');

        // Check stock reduction
        const stockResult = await pool.query(
            'SELECT stock_quantity FROM products WHERE product_sku = $1',
            [product.product_sku]
        );

        expect(Number(stockResult.rows[0].stock_quantity)).toBe(7);

        // Check bill total
        expect(Number(response.body.bill.total_amount)).toBe(300);
    });


    // TEST 2: Insufficient stock
    test('should reject the whole bill if any product has insufficient stock', async () => {

        const product1 = await createProduct('Test Keyboard', 10, 500);
        const product2 = await createProduct('Test Monitor', 1, 5000);

        const response = await request(app)
            .post('/api/billing/save')
            .send({
                bill_type: 'SALE',
                payment_type: 'CASH',
                items: [
                    {
                        product_sku: product1.product_sku,
                        quantity: 2
                    },
                    {
                        product_sku: product2.product_sku,
                        quantity: 2
                    }
                ]
            });

        // Bill should be rejected
        expect(response.status).toBe(400);
        expect(response.body.message).toContain('Insufficient stock');

        // Neither product stock should change
        const stockResult = await pool.query(
            `SELECT product_sku, stock_quantity
             FROM products
             ORDER BY product_sku`
        );

        expect(Number(stockResult.rows[0].stock_quantity)).toBe(10);
        expect(Number(stockResult.rows[1].stock_quantity)).toBe(1);

        // No bill should be saved
        const billResult = await pool.query(
            'SELECT COUNT(*) FROM bills'
        );

        expect(Number(billResult.rows[0].count)).toBe(0);

        // No bill items should be saved
        const itemResult = await pool.query(
            'SELECT COUNT(*) FROM bill_items'
        );

        expect(Number(itemResult.rows[0].count)).toBe(0);

        // No stock movements should be recorded
        const movementResult = await pool.query(
            'SELECT COUNT(*) FROM stock_movements'
        );

        expect(Number(movementResult.rows[0].count)).toBe(0);
    });


    // TEST 3: Multiple product bill
    test('should save multiple products and update each stock correctly', async () => {

        const product1 = await createProduct('Test Mouse', 10, 100);
        const product2 = await createProduct('Test Keyboard', 20, 500);

        const response = await request(app)
            .post('/api/billing/save')
            .send({
                bill_type: 'SALE',
                payment_type: 'UPI',
                items: [
                    {
                        product_sku: product1.product_sku,
                        quantity: 2
                    },
                    {
                        product_sku: product2.product_sku,
                        quantity: 3
                    }
                ]
            });

        expect(response.status).toBe(201);

        // Total = (2 × 100) + (3 × 500) = 1700
        expect(Number(response.body.bill.total_amount)).toBe(1700);

        // Check first product stock
        const stock1 = await pool.query(
            'SELECT stock_quantity FROM products WHERE product_sku = $1',
            [product1.product_sku]
        );

        expect(Number(stock1.rows[0].stock_quantity)).toBe(8);

        // Check second product stock
        const stock2 = await pool.query(
            'SELECT stock_quantity FROM products WHERE product_sku = $1',
            [product2.product_sku]
        );

        expect(Number(stock2.rows[0].stock_quantity)).toBe(17);

        // Check bill items
        const items = await pool.query(
            'SELECT * FROM bill_items WHERE bill_number = $1',
            [response.body.bill.bill_number]
        );

        expect(items.rows).toHaveLength(2);
    });

});
