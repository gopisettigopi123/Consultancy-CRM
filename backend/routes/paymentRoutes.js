const express = require('express');
const {
    getPayments, createPayment, updatePayment, deletePayment,
} = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');

const router = express.Router();

const viewFinance = allowAccess({
    roles: ['Admin Team', 'Account'],
    permissions: ['view_finance', 'manage_finance'],
});
const manageFinance = allowAccess({
    roles: ['Admin Team', 'Account'],
    permissions: ['manage_finance'],
});

router.use(protect);
router.route('/').get(viewFinance, getPayments).post(manageFinance, createPayment);
router.route('/:id').put(manageFinance, updatePayment).delete(manageFinance, deletePayment);

module.exports = router;
