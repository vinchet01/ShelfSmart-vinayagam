const express = require('express');
const router = express.Router();

const {
    saveBill,
    getPastBills,
    getBillItems
} = require('../controllers/billingController');

router.post('/save', saveBill);
router.get('/past', getPastBills);
router.get('/:billNumber/items', getBillItems);

module.exports = router;
