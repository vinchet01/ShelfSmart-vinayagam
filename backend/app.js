const express = require('express');
const app = express();
app.use(express.json());
const pool = require('./config/db');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');
const billingRoutes = require('./routes/billingRoutes');


app.use(cors({
    origin: 'http://localhost:3000'
}));

app.use(express.json());
app.use('/api/products', productRoutes);
app.use('/api/billing', billingRoutes);

app.get('/', (req, res) => {
    res.send('ShelfSmart API is running!');
});



// Test database connection
app.get('/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            message: 'Database connected successfully!',
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});



module.exports = app;