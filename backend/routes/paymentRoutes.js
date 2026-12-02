const express = require('express');
const {
    getPayments, createPayment, updatePayment, deletePayment,
} = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody } = require('../middlewares/validationMiddleware');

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
router.route('/')
    .get(viewFinance, getPayments)
    .post(manageFinance, validateBody({
        allowed: ['candidate', 'company', 'amount', 'dueDate', 'status'],
        required: ['candidate', 'company', 'amount', 'dueDate'],
        numbers: ['amount'],
        objectIds: ['candidate'],
        enums: { status: ['Upcoming', 'Paid', 'Overdue'] },
    }), createPayment);
router.route('/:id')
    .put(manageFinance, validateObjectIdParams('id'), validateBody({
        allowed: ['candidate', 'company', 'amount', 'dueDate', 'status'],
        numbers: ['amount'],
        objectIds: ['candidate'],
        enums: { status: ['Upcoming', 'Paid', 'Overdue'] },
    }), updatePayment)
    .delete(manageFinance, validateObjectIdParams('id'), deletePayment);

module.exports = router;
