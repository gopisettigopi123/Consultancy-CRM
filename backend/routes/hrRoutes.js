const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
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

router.route('/employees').get(viewHr, getEmployees).post(manageHr, createEmployee);
router.route('/employees/:id').put(manageHr, updateEmployee).delete(manageHr, deleteEmployee);

router.route('/attendance').get(viewHr, getAttendance).post(manageHr, createAttendance);
router.route('/attendance/:id').delete(manageHr, deleteAttendance);

router.route('/payroll').get(viewHr, getPayrolls).post(manageHr, createPayroll);
router.route('/payroll/:id').put(manageHr, updatePayroll).delete(manageHr, deletePayroll);

module.exports = router;
