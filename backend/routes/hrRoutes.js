const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody } = require('../middlewares/validationMiddleware');
const {
    getEmployees, createEmployee, updateEmployee, deleteEmployee,
} = require('../controllers/employeeController');
const {
    getAttendance, createAttendance, deleteAttendance,
} = require('../controllers/attendanceController');
const {
    getPayrolls, createPayroll, updatePayroll, deletePayroll,
} = require('../controllers/payrollController');

const viewHr = allowAccess({
    roles: ['Admin Team', 'HR Team'],
    permissions: ['view_hr', 'manage_hr'],
});
const manageHr = allowAccess({
    roles: ['Admin Team', 'HR Team'],
    permissions: ['manage_hr'],
});

router.use(protect);

router.route('/employees')
    .get(viewHr, getEmployees)
    .post(manageHr, validateBody({
        allowed: ['employeeId', 'name', 'role', 'email', 'phone', 'location', 'department', 'status', 'company'],
        required: ['employeeId', 'name', 'role', 'email'],
    }), createEmployee);
router.route('/employees/:id')
    .put(manageHr, validateObjectIdParams('id'), validateBody({
        allowed: ['employeeId', 'name', 'role', 'email', 'phone', 'location', 'department', 'status', 'company'],
    }), updateEmployee)
    .delete(manageHr, validateObjectIdParams('id'), deleteEmployee);

router.route('/attendance')
    .get(viewHr, getAttendance)
    .post(manageHr, validateBody({
        allowed: ['employee', 'employeeName', 'date', 'checkIn', 'checkOut', 'duration', 'status', 'notes', 'company'],
        required: ['employeeName', 'date'],
        objectIds: ['employee'],
    }), createAttendance);
router.route('/attendance/:id').delete(manageHr, validateObjectIdParams('id'), deleteAttendance);

router.route('/payroll')
    .get(viewHr, getPayrolls)
    .post(manageHr, validateBody({
        allowed: ['paymentId', 'employee', 'employeeName', 'amount', 'month', 'disbursementDate', 'status', 'notes', 'company'],
        required: ['paymentId', 'employeeName', 'amount', 'month'],
        numbers: ['amount'],
        objectIds: ['employee'],
        enums: { status: ['Paid', 'Processing', 'On Hold'] },
    }), createPayroll);
router.route('/payroll/:id')
    .put(manageHr, validateObjectIdParams('id'), validateBody({
        allowed: ['paymentId', 'employee', 'employeeName', 'amount', 'month', 'disbursementDate', 'status', 'notes', 'company'],
        numbers: ['amount'],
        objectIds: ['employee'],
        enums: { status: ['Paid', 'Processing', 'On Hold'] },
    }), updatePayroll)
    .delete(manageHr, validateObjectIdParams('id'), deletePayroll);

module.exports = router;
