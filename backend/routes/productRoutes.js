const express = require('express');
const router = express.Router();

const { addProduct,
        getProducts,
        updateProduct,
        deleteProduct
} = require('../controllers/productController');

router.post('/add', addProduct);
router.get('/', getProducts);
router.put('/:sku', updateProduct);
router.delete('/:sku', deleteProduct);

module.exports = router;
