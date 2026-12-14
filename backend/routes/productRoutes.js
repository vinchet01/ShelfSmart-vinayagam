
const express = require('express');
const router = express.Router();

const {
    addProduct,
    getProducts,
    updateProduct,
    deleteProduct,
    searchProducts
} = require('../controllers/productController');

// Search products for billing
router.get('/search', searchProducts);

router.post('/add', addProduct);
router.get('/', getProducts);
router.put('/:sku', updateProduct);
router.delete('/:sku', deleteProduct);

module.exports = router;
