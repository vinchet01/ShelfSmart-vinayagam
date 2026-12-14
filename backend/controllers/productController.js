
const pool = require('../config/db');


const getProducts = async (req, res) => {
    try {
        const query = `
            SELECT *
            FROM products
            ORDER BY product_sku DESC;
        `;

        const result = await pool.query(query);

        res.status(200).json({
            message: 'Products fetched successfully',
            products: result.rows
        });

    } catch (error) {
        console.error('Error fetching products:', error.message);

        res.status(500).json({
            message: 'Failed to fetch products'
        });
    }
};


const searchProducts = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || !q.trim()) {
            return res.status(200).json({
                products: []
            });
        }

        const query = `
            SELECT
                product_sku,
                product_name,
                selling_price,
                cost_price,
                stock_quantity
            FROM products
            WHERE product_name ILIKE $1
            ORDER BY product_name ASC
            LIMIT 10;
        `;

        const result = await pool.query(query, [
            `%${q.trim()}%`
        ]);

        res.status(200).json({
            products: result.rows
        });

    } catch (error) {
        console.error('Product search error:', error.message);

        res.status(500).json({
            message: 'Failed to search products'
        });
    }
};





const addProduct = async (req, res) => {
    try {
        const {
            product_name,
            cost_price,
            selling_price,
            product_category,
            stock_quantity,
            low_stock_threshold
        } = req.body;

        const query = `
            INSERT INTO products (
                product_name,
                cost_price,
                selling_price,
                product_category,
                stock_quantity,
                low_stock_threshold
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *;
        `;

        const values = [
            product_name,
            cost_price,
            selling_price,
            product_category,
            stock_quantity ?? 0,
            low_stock_threshold ?? 5
        ];

        const result = await pool.query(query, values);

        res.status(201).json({
            message: 'Product added successfully',
            product: result.rows[0]
        });

    } catch (error) {
        console.error('Error adding product:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Product name already exists'
            });
        }

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};



const updateProduct = async (req, res) => {
    try {
        const { sku } = req.params;

        const {
            product_name,
            cost_price,
            selling_price,
            product_category,
            stock_quantity,
            low_stock_threshold
        } = req.body;

        const query = `
            UPDATE products
            SET
                product_name = $1,
                cost_price = $2,
                selling_price = $3,
                product_category = $4,
                stock_quantity = $5,
                low_stock_threshold = $6,
                updated_at = NOW()
            WHERE product_sku = $7
            RETURNING *;
        `;

        const values = [
            product_name,
            cost_price,
            selling_price,
            product_category,
            stock_quantity,
            low_stock_threshold,
            sku
        ];

        const result = await pool.query(query, values);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product updated successfully',
            product: result.rows[0]
        });

    } catch (error) {
        console.error('Update product error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Product name already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to update product'
        });
    }
};


const deleteProduct = async (req, res) => {
    try {
        const { sku } = req.params;

        const query = `
            DELETE FROM products
            WHERE product_sku = $1
            RETURNING *;
        `;

        const result = await pool.query(query, [sku]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product deleted successfully',
            product: result.rows[0]
        });

    } catch (error) {
        console.error('Delete product error:', error.message);

        res.status(500).json({
            message: 'Failed to delete product'
        });
    }
};



module.exports = {
    addProduct,
    getProducts,
    deleteProduct,
    updateProduct,
    searchProducts
};