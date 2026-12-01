const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');

// ── EMPLOYEES ──
exports.getEmployees = async (req, res) => {
    try {
        const data = await Employee.find().sort({ createdAt: -1 });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createEmployee = async (req, res) => {
    try {
        const data = await Employee.create(req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.updateEmployee = async (req, res) => {
    try {
        const data = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!data) return res.status(404).json({ success: false, error: 'Employee not found' });
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.deleteEmployee = async (req, res) => {
    try {
        const data = await Employee.findByIdAndDelete(req.params.id);
        if (!data) return res.status(404).json({ success: false, error: 'Employee not found' });
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ── ATTENDANCE ──
exports.getAttendance = async (req, res) => {
    try {
        const data = await Attendance.find().sort({ date: -1, createdAt: -1 });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createAttendance = async (req, res) => {
    try {
        const data = await Attendance.create(req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.deleteAttendance = async (req, res) => {
    try {
        const data = await Attendance.findByIdAndDelete(req.params.id);
        if (!data) return res.status(404).json({ success: false, error: 'Attendance record not found' });
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ── PAYROLL ──
exports.getPayrolls = async (req, res) => {
    try {
        const data = await Payroll.find().sort({ createdAt: -1 });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createPayroll = async (req, res) => {
    try {
        const data = await Payroll.create(req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.updatePayroll = async (req, res) => {
    try {
        const data = await Payroll.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!data) return res.status(404).json({ success: false, error: 'Payroll record not found' });
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.deletePayroll = async (req, res) => {
    try {
        const data = await Payroll.findByIdAndDelete(req.params.id);
        if (!data) return res.status(404).json({ success: false, error: 'Payroll record not found' });
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
