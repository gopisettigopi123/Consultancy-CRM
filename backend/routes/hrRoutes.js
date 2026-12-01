const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/authMiddleware');
const {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAttendance,
    createAttendance,
    deleteAttendance,
    getPayrolls,
    createPayroll,
    updatePayroll,
    deletePayroll,
} = require('../controllers/hrController');

router.use(protect);
router.use(authorize('Admin', 'Admin Team', 'HR Team'));

router.route('/employees').get(getEmployees).post(createEmployee);
router.route('/employees/:id').put(updateEmployee).delete(deleteEmployee);

router.route('/attendance').get(getAttendance).post(createAttendance);
router.route('/attendance/:id').delete(deleteAttendance);

router.route('/payroll').get(getPayrolls).post(createPayroll);
router.route('/payroll/:id').put(updatePayroll).delete(deletePayroll);

module.exports = router;
