const express = require('express');
const {
    getPayments, getPaymentEmployees, createPayment, updatePayment, deletePayment,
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
router.get('/employees', viewFinance, getPaymentEmployees);
router.route('/')
    .get(viewFinance, getPayments)
    .post(manageFinance, validateBody({
        allowed: ['candidate', 'employee', 'company', 'amount', 'dueDate', 'status', 'paymentId', 'month', 'basicSalary', 'allowances', 'deductions', 'netAmount', 'paymentMode', 'transactionReference', 'notes', 'paidDate'],
        numbers: ['amount', 'basicSalary', 'allowances', 'deductions', 'netAmount'],
        objectIds: ['candidate', 'employee'],
        enums: { status: ['Upcoming', 'Paid', 'Overdue', 'Processing', 'On Hold'] },
    }), createPayment);
router.route('/:id')
    .put(manageFinance, validateObjectIdParams('id'), validateBody({
        allowed: ['candidate', 'employee', 'company', 'amount', 'dueDate', 'status', 'paymentId', 'month', 'basicSalary', 'allowances', 'deductions', 'netAmount', 'paymentMode', 'transactionReference', 'notes', 'paidDate'],
        numbers: ['amount', 'basicSalary', 'allowances', 'deductions', 'netAmount'],
        objectIds: ['candidate', 'employee'],
        enums: { status: ['Upcoming', 'Paid', 'Overdue', 'Processing', 'On Hold'] },
    }), updatePayment)
    .delete(manageFinance, validateObjectIdParams('id'), deletePayment);

module.exports = router;
