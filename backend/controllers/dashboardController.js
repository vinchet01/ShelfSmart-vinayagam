
const pool = require('../config/db');

const getDashboardData = async (req, res) => {
    try {

        // Get today's total sales
        const salesResult = await pool.query(`
            SELECT COALESCE(SUM(total_amount), 0) AS total_sales
            FROM bills
            WHERE bill_type = 'SALE'
            AND bill_date >= CURRENT_DATE
            AND bill_date < CURRENT_DATE + INTERVAL '1 day'
        `);

        // Get 5 products with the lowest stock
        const stockResult = await pool.query(`
            SELECT
                product_sku,
                product_name,
                stock_quantity,
                low_stock_threshold
            FROM products
            ORDER BY stock_quantity ASC, product_name ASC
            LIMIT 5
        `);

        // Get today's total profit from sales
const profitResult = await pool.query(`
    SELECT COALESCE(
        SUM(
            (bi.unit_price - bi.unit_cost_price) * bi.quantity
        ), 0
    ) AS total_profit
    FROM bill_items bi
    JOIN bills b
        ON bi.bill_number = b.bill_number
    WHERE b.bill_type = 'SALE'
    AND b.bill_date >= CURRENT_DATE
    AND b.bill_date < CURRENT_DATE + INTERVAL '1 day'
`);

        res.status(200).json({
            totalSales: salesResult.rows[0].total_sales,
            totalProfit: profitResult.rows[0].total_profit,
            lowestStock: stockResult.rows
        });

    } catch (error) {
        console.error('Dashboard error:', error);

        res.status(500).json({
            message: 'Failed to fetch dashboard data'
        });
    }
};

module.exports = {
    getDashboardData
};
